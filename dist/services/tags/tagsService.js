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
class TagsService {
    createTag(userId, name, color) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("tags")
                    .insert([
                    {
                        user_id: userId,
                        name: name,
                        color: color,
                        created_at: new Date().toISOString(),
                    },
                ]);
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
    deleteTag(tagId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { error } = yield supabase_1.default
                    .getClient()
                    .from("tags")
                    .delete()
                    .eq("id", tagId);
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
    getTagsForUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("tags")
                    .select("*")
                    .eq("user_id", userId);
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
    updateTag(tagId, name, color) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("tags")
                    .update({ name: name, color: color })
                    .eq("id", tagId);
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
    addTagToFile(fileId, tagId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data: fileData, error: fileError } = yield supabase_1.default
                    .getClient()
                    .from("files")
                    .select("file_tags")
                    .eq("id", fileId)
                    .single();
                if (fileError) {
                    throw fileError;
                }
                let currentTags = fileData.file_tags || [];
                if (!currentTags.includes(tagId)) {
                    currentTags.push(tagId);
                }
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("files")
                    .update({ file_tags: currentTags })
                    .eq("id", fileId);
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
    removeTagFromFile(fileId, tagId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { data, error } = yield supabase_1.default
                    .getClient()
                    .from("files")
                    .select("file_tags")
                    .eq("id", fileId)
                    .single();
                if (error) {
                    throw error;
                }
                const fileTags = data.file_tags || [];
                const updatedTags = fileTags.filter((id) => id !== tagId);
                const { error: updateError } = yield supabase_1.default
                    .getClient()
                    .from("files")
                    .update({ file_tags: updatedTags })
                    .eq("id", fileId);
                if (updateError) {
                    throw updateError;
                }
                return { success: true, data: updatedTags };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
}
exports.default = TagsService;
