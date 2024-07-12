import {Request, Response} from "express";
import FileDBService from "./fileDBService";
import FileStorageService from "./fileStorageService";
import {
    isErrorMoveResponse,
    isErrorResponse,
    isErrorUploadResponse
} from "../../utils/erroHandler";
import {SuccessStorageResponse} from "../../types/types";


class FileService {
    private fileStorageService: FileStorageService;
    private fileDBService: FileDBService;

    constructor() {
        this.fileStorageService = new FileStorageService();
        this.fileDBService = new FileDBService();
    }

    async uploadFile(req: Request, res: Response) {
        try {
            // TODO add transaction implementation here to rollback if one of the operations fails
            const uploadResult = await this.fileStorageService.uploadFile(req, res);

            if (isErrorUploadResponse(uploadResult)) {
                return false;
            }
            const file_url = uploadResult.data.path;
            const file_name = uploadResult.data.path.split('/').pop();
            const user_id = req.body.user_id;
            const file = {
                file_name: file_name || 'empty_name',
                file_url,
                user_id,
            }
            const dbUpload = await this.fileDBService.uploadFile(file);
            if (dbUpload.success) {
                return true;
            } else {
                return false;
            }
        } catch (error) {
            return false;
        }
    }

    async moveFile(fromPath: string, toPath: string, file_id: string) {
        try {
            const moveResult = await this.fileStorageService.moveFile(fromPath, toPath);
            if (isErrorMoveResponse(moveResult)) {
                return false;
            }

            const dbMove = await this.fileDBService.moveFile(toPath, file_id);
            if (dbMove.success) {
                return true;
            } else {
                return false;
            }

        } catch (error) {
            return false;
        }
    }

    async copyFile(fromPath: string, toPath: string, file_id: string) {
        try {
            const copyResult = await this.fileStorageService.copyFile(fromPath, toPath);
            if (isErrorResponse(copyResult)) {
                return false;
            }
            const dbCopy = await this.fileDBService.copyFile(toPath, file_id);
            if (dbCopy.success) {
                return true;
            } else {
                return false;
            }

        } catch (error) {
            return false;
        }
    }

    async deleteFile(fromPath: string | string[], file_id: string) {
        try {
            const pathToDelete = Array.isArray(fromPath) ? fromPath : [fromPath];
            const copyResult = await this.fileStorageService.deleteFile(pathToDelete);
            if (isErrorResponse(copyResult)) {
                return false;
            }

            const dbDelete = await this.fileDBService.deleteFile(file_id);
            if (dbDelete.success) {
                return true;
            } else {
                return false;
            }

        } catch (error) {
            return false;
        }
    }

    async downloadFile(file_id: string) {
        try {
            const dbDownload = await this.fileDBService.getFile(file_id);
            if (dbDownload.success && dbDownload.data) {
                const file = this.fileStorageService.downloadFile(dbDownload.data.file_url);

                if (isErrorResponse(file)) {
                    return false;
                }
                return file as SuccessStorageResponse<{ data: Blob }>
            } else {
                return false;
            }

        } catch (error) {
            return false;
        }
    }

}

export default FileService;