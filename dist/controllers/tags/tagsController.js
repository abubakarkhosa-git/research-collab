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
const erroHandler_1 = require("@utils/erroHandler");
const tagsService_1 = __importDefault(require("../../services/tags/tagsService"));
const tagsService = new tagsService_1.default();
class TagsController {
    createTag(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { userId, name, color } = req.body;
                if (!userId || !name || !color) {
                    return res.status(400).json({ message: 'Missing required fields' });
                }
                const result = yield tagsService.createTag(userId, name, color);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error creating tag' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    deleteTag(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { tagId } = req.params;
                const result = yield tagsService.deleteTag(tagId);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error deleting tag' });
                }
            }
            catch (error) {
                const statusCode = 500;
                const message = 'Internal Server Error';
                return res.status(statusCode).json({ message });
            }
        });
    }
    getTags(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { userId } = req.params;
                const result = yield tagsService.getTagsForUser(userId);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error retrieving tags' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    updateTag(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { tagId } = req.params;
                const { name, color } = req.body;
                if (!name || !color) {
                    return res.status(400).json({ message: 'Missing required fields' });
                }
                const result = yield tagsService.updateTag(tagId, name, color);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error updating tag' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    addTagToFile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { fileId, tagId } = req.body;
                if (!fileId || !tagId) {
                    return res.status(400).json({ message: 'Missing required fields' });
                }
                const result = yield tagsService.addTagToFile(fileId, tagId);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error adding tag to file' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    removeTagFromFile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { fileId, tagId } = req.body;
                if (!fileId || !tagId) {
                    return res.status(400).json({ message: 'Missing required fields' });
                }
                const result = yield tagsService.removeTagFromFile(fileId, tagId);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error removing tag from file' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
}
exports.default = new TagsController();
