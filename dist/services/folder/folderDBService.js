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
class FolderDBService {
    createFolder(folder) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .insert([
                    {
                        id: folder.id,
                        folder_name: folder.folder_name,
                        parent_id: folder.parent_id || null,
                        user_id: folder.user_id,
                        created_at: new Date().toISOString(),
                    },
                ])
                    .select()
                    .single();
                if (error) {
                    throw error;
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    getFolder(folder_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .select("*")
                    .eq("id", folder_id)
                    .single();
                if (error) {
                    throw error;
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    updateFolder(folderId, updates) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .update(updates)
                    .eq("id", folderId)
                    .single();
                if (error) {
                    throw error;
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    deleteFolder(folder_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .delete()
                    .eq("id", folder_id);
                if (error) {
                    throw error;
                }
                return { success: true };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
    getUserFolders(user_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("folders")
                    .select("*")
                    .eq("user_id", user_id);
                if (error) {
                    throw error;
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
}
exports.default = FolderDBService;
