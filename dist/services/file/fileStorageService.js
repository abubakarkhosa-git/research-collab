var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { getPDFMetadataAI } from "../../utils/ai/getPDFMetadataAI.js";
import supabase from "../db/supabase.js";
import PdfService from "../pdf/pdfData.js";
export default class FileStorageService {
    constructor(bucketName = "ai-pdf-bucket") {
        this.bucketName = bucketName;
        this.pdfService = new PdfService();
    }
    uploadFile(req, res, file_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (req.file) {
                    const fileBuffer = req.file.buffer;
                    const file_size = req.file.size;
                    const userId = req.body.user_id;
                    const filePath = `${userId}/${file_id}`;
                    const { data: folderData, error: folderError } = yield supabase
                        .getClient()
                        .storage.from(this.bucketName)
                        .list(userId, {
                        limit: 1,
                    });
                    if (folderError) {
                        throw folderError;
                    }
                    if (!folderData || folderData.length === 0) {
                        const { data: folderCreateData, error: folderCreateError } = yield supabase
                            .getClient()
                            .storage.from(this.bucketName)
                            .upload(`${userId}/.init`, new Buffer(""));
                        if (folderCreateError) {
                            throw folderCreateError;
                        }
                    }
                    const { data, error } = yield supabase
                        .getClient()
                        .storage.from(this.bucketName)
                        .upload(filePath, fileBuffer, {
                        cacheControl: "3600",
                        upsert: false,
                    });
                    if (error) {
                        throw error;
                    }
                    const pdfData = yield getPDFMetadataAI(fileBuffer);
                    const { data: fileData, error: fileError } = yield this.pdfService.setBasicMetadata(Object.assign(Object.assign({}, mapAIBasicToBasicPDFInformation(pdfData)), { file_size }), file_id);
                    if (fileError) {
                        throw fileError;
                    }
                    return { data, error, pdfData };
                }
                else {
                    throw new Error("No file provided");
                }
            }
            catch (error) {
                const errorResponse = {
                    statusCode: "500",
                    error: "error", // TODO Change to error code
                    message: "Unexpected error occurred during file upload",
                };
                return errorResponse;
            }
        });
    }
    moveFile(fromPath, toPath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase
                    .getClient()
                    .storage.from(this.bucketName)
                    .move(fromPath, toPath);
                if (error) {
                    throw error;
                }
                return { data, error };
            }
            catch (error) {
                const errorResponse = {
                    statusCode: "500",
                    error: "error", // TODO Change to error code
                    message: "Unexpected error occurred during file move",
                };
                return errorResponse;
            }
        });
    }
    copyFile(fromPath, toPath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase
                    .getClient()
                    .storage.from(this.bucketName)
                    .copy(fromPath, toPath);
                if (error) {
                    throw error;
                }
                return { data, error };
            }
            catch (error) {
                const errorResponse = {
                    statusCode: "500",
                    error: "error", // TODO Change to error code
                    message: "Unexpected error occurred during file move",
                };
                return errorResponse;
            }
        });
    }
    deleteFile(fromPath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase
                    .getClient()
                    .storage.from(this.bucketName)
                    .remove(fromPath);
                if (error) {
                    throw error;
                }
                return { data, error };
            }
            catch (error) {
                const errorResponse = {
                    statusCode: "500",
                    error: "error",
                    message: "Unexpected error occurred during file deletion",
                };
                return errorResponse;
            }
        });
    }
    downloadFile(fromPath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase
                    .getClient()
                    .storage.from(this.bucketName)
                    .download(fromPath);
                if (error) {
                    throw error;
                }
                return { data, error };
            }
            catch (error) {
                const errorResponse = {
                    statusCode: "500",
                    error: "error", // TODO Change to error code
                    message: "Unexpected error occurred during file download",
                };
                return errorResponse;
            }
        });
    }
}
function mapAIBasicToBasicPDFInformation(aiBasicInfo) {
    return {
        title: aiBasicInfo.Title,
        authors: aiBasicInfo.Authors,
        publication_date: aiBasicInfo["Publication Date"],
        number_of_pages: aiBasicInfo["Number Of Pages"],
        upload_date: aiBasicInfo["Upload Date"],
        file_size: aiBasicInfo["File Size"],
    };
}
