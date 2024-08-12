"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("../../utils/uuid");
const supabase_1 = __importDefault(require("../db/supabase"));
const folderDBService_1 = __importDefault(require("./folderDBService"));
class FolderService {
    constructor() {
        this.folderDBService = new folderDBService_1.default();
    }
    getOrCreateRootFolder(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const response = yield this.getRootFolder(userId);
                if (response.success) {
                    return response;
                }
                else {
                    const rootFolder = {
                        id: (0, uuid_1.generateUuid)(),
                        user_id: userId,
                        folder_name: "root",
                        is_root: true,
                    };
                    const createResponse = yield this.createFolder(rootFolder);
                    if (createResponse.success) {
                        return createResponse;
                    }
                    else {
                        throw new Error("Error creating root folder");
                    }
                }
            }
            catch (error) {
                throw new Error(`Error getting or creating root folder: ${error.message}`);
            }
        });
    }
    getFolderContents(userId, folderId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data: folderData, error: folderError } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .select("*, files(*), folders(*)")
                    .eq("user_id", userId)
                    .eq("id", folderId)
                    .single();
                if (folderError && folderError.code !== "PGRST116") {
                    throw folderError;
                }
                if (folderData) {
                    return { success: true, folder: folderData };
                }
                else {
                    throw new Error("Folder not found");
                }
            }
            catch (error) {
                throw new Error(`Error getting folder contents: ${error.message}`);
            }
        });
    }
    getRootFolder(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data: folderData, error: folderError } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .select("*, files(*), folders(*)")
                    .eq("user_id", userId)
                    .eq("is_root", true)
                    .single();
                if (folderError && folderError.code !== "PGRST116") {
                    throw folderError;
                }
                if (folderData) {
                    return { success: true, folder: folderData };
                }
                else {
                    return { success: false, error: "No root folder found" };
                }
            }
            catch (error) {
                throw new Error(`Error getting root folder: ${error.message}`);
            }
        });
    }
    createFolder(folder) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data: folderData, error: folderError } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .insert([folder])
                    .select()
                    .single();
                if (folderError) {
                    throw folderError;
                }
                return { success: true, data: folderData };
            }
            catch (error) {
                throw new Error(`Error creating folder: ${error.message}`);
            }
        });
    }
    deleteFolder(folderId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .delete()
                    .eq("id", folderId);
                if (error) {
                    return { success: false, error: error.message };
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    getFolderPath(folderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const path = [];
            let currentFolderId = folderId;
            while (currentFolderId) {
                const { data: folderData, error: folderError, } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .select("id, folder_name, parent_id")
                    .eq("id", currentFolderId)
                    .single();
                if (folderError) {
                    throw folderError;
                }
                if (folderData) {
                    path.push({ id: folderData.id, folder_name: folderData.folder_name });
                    currentFolderId = folderData.parent_id;
                }
                else {
                    throw new Error("Folder not found");
                }
            }
            return path.reverse();
        });
    }
    moveFolder(folderId, newParentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const dbMove = yield this.folderDBService.updateFolder(folderId, {
                    parent_id: newParentId,
                });
                return dbMove.success;
            }
            catch (error) {
                return false;
            }
        });
    }
}
exports.default = FolderService;
