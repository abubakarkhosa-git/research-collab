import supabase from "../db/supabase";
import {Request, Response} from "express";
import multer from "multer";
import {
    ErrorStorageUploadResponse,
    StorageApiUploadResponse,
    SuccessStorageMoveResponse, SuccessStorageResponse,
    SuccessStorageUploadResponse
} from "../../types/types";

export default class FileStorageService {
    private bucketName: string;
    private upload: multer.Multer;
    private readonly storage: multer.StorageEngine;

    constructor(bucketName: string = 'ai-pdf-bucket') {
        this.bucketName = bucketName;
        this.storage = multer.memoryStorage();
        this.upload = multer({
            storage: this.storage,
            limits: {fileSize: 5 * 1024 * 1024}, // 2MB
        });
    }

    private async handleMulter(req: Request, res: Response): Promise<void> {
        return new Promise((resolve, reject) => {
            this.upload.single('file')(req, res, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }


    async uploadFile(req: Request, res: Response): Promise<StorageApiUploadResponse> {
        try {
            await this.handleMulter(req, res);

            if (req.file) {
                const fileBuffer = req.file.buffer;
                const fileName = req.file.originalname;
                // TODO ADD additional logic extraction of pdf metadata
                const {data, error} = await supabase.getClient().storage
                    .from(this.bucketName)
                    .upload(fileName, fileBuffer, {
                        cacheControl: '3600',
                        upsert: false,
                    });
                if (error) {
                    throw error;
                }
                return {data, error} as SuccessStorageUploadResponse;
            } else {
                throw new Error('No file provided');
            }
        } catch (error) {
            const errorResponse: ErrorStorageUploadResponse = {
                statusCode: '500',
                error: 'error', // TODO Change to error code
                message: 'Unexpected error occurred during file upload'
            };
            return errorResponse;
        }
    }

    async moveFile(fromPath: string, toPath: string) {
        try {
            const {data, error}= await supabase.getClient()
                .storage
                .from(this.bucketName)
                .move(fromPath, toPath)

            if (error) {
                throw error;
            }

            return {data, error} as SuccessStorageMoveResponse;

        } catch (error) {
            const errorResponse: ErrorStorageUploadResponse = {
                statusCode: '500',
                error: 'error', // TODO Change to error code
                message: 'Unexpected error occurred during file move'
            };
            return errorResponse;
        }
    }

    async copyFile(fromPath: string, toPath: string) {
        try {
            const {data, error}= await supabase.getClient()
                .storage
                .from(this.bucketName)
                .copy(fromPath, toPath)

            if (error) {
                throw error;
            }

            return {data, error} as SuccessStorageResponse<{path: string}>;

        } catch (error) {
            const errorResponse: ErrorStorageUploadResponse = {
                statusCode: '500',
                error: 'error', // TODO Change to error code
                message: 'Unexpected error occurred during file move'
            };
            return errorResponse;
        }
    }

    async deleteFile(fromPath: string[]) {
        try {
            const {data, error}= await supabase.getClient()
                .storage
                .from(this.bucketName)
                .remove(fromPath)

            if (error) {
                throw error;
            }

            return {data, error} as unknown as SuccessStorageResponse<{data: []}>;

        } catch (error) {
            const errorResponse: ErrorStorageUploadResponse = {
                statusCode: '500',
                error: 'error', // TODO Change to error code
                message: 'Unexpected error occurred during file move'
            };
            return errorResponse;
        }
    }

    async downloadFile(fromPath: string) {
        try {
            const { data, error } = await supabase.getClient()
                .storage
                .from(this.bucketName)
                .download(fromPath)
            if (error) {
                console.log('error', error)
                throw error;
            }
            console.log(data)
            return {data, error} as unknown as SuccessStorageResponse<{data: Blob}>;
        } catch (error) {
            const errorResponse: ErrorStorageUploadResponse = {
                statusCode: '500',
                error: 'error', // TODO Change to error code
                message: 'Unexpected error occurred during file download'
            };
            return errorResponse;
        }
    }

}
