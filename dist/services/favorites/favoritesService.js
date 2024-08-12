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
const supabase_1 = __importDefault(require("../db/supabase"));
const fileService_1 = __importDefault(require("../file/fileService"));
const folderService_1 = __importDefault(require("../folder/folderService"));
class FavoritesService {
    constructor() {
        this.fileService = new fileService_1.default();
        this.folderService = new folderService_1.default();
    }
    addToFavorites(userId, itemId, itemType) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("favorites")
                    .insert([
                    {
                        user_id: userId,
                        item_id: itemId,
                        item_type: itemType,
                        created_at: new Date().toISOString(),
                    },
                ])
                    .select(); // Select to get the inserted record
                if (error) {
                    throw error;
                }
                return { success: true, data: data[0] };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    deleteFromFavorites(favoriteId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("favorites")
                    .delete()
                    .eq("item_id", favoriteId)
                    .select(); // Select to get the deleted record
                if (error) {
                    throw error;
                }
                return { success: true, data: data[0] };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    getUserFavorites(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data: favorites, error } = yield supabase_1.default
                    .getClient()
                    .from("favorites")
                    .select("*")
                    .eq("user_id", userId);
                if (error) {
                    throw error;
                }
                const files = [];
                const folders = [];
                for (const favorite of favorites) {
                    if (favorite.item_type === "file") {
                        const fileInfo = yield this.fileService.getFileInfo(favorite.item_id);
                        if (fileInfo) {
                            files.push({
                                id: fileInfo.data.id,
                                file_name: fileInfo.data.file_name,
                                user_id: fileInfo.data.user_id,
                                created_at: fileInfo.data.created_at,
                                // Add other required fields from FileInfo
                            });
                        }
                    }
                    else if (favorite.item_type === "folder") {
                        const folderContents = yield this.folderService.getFolderContents(userId, favorite.item_id);
                        if (folderContents.success) {
                            const folderData = folderContents.folder;
                            folders.push({
                                id: folderData.id,
                                folder_name: folderData.folder_name,
                                parent_id: folderData.parent_id,
                                user_id: folderData.user_id,
                                created_at: folderData.created_at,
                            });
                        }
                    }
                }
                const resultData = {
                    id: "root",
                    folder_name: "Favorites",
                    parent_id: null,
                    user_id: userId,
                    created_at: "",
                    files: files,
                    folders: folders,
                };
                return { success: true, data: resultData };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
}
exports.default = FavoritesService;
