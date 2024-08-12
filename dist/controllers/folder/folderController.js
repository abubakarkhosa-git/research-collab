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
const erroHandler_1 = require("../../utils/erroHandler");
const folderService_1 = __importDefault(require("../../services/folder/folderService"));
const uuid_1 = require("../../utils/uuid");
const folderService = new folderService_1.default();
class FolderController {
    getFolderContents(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { userId, folderId } = req.params;
                if (!folderId) {
                    const result = yield folderService.getRootFolder(userId);
                    if (result.success) {
                        return res.status(200).json(result.folder);
                    }
                    else {
                        return res
                            .status(404)
                            .json({ message: 'Error getting folder contents' });
                    }
                }
                const result = yield folderService.getFolderContents(userId, folderId);
                if (result.success) {
                    return res.status(200).json(result.folder);
                }
                else {
                    return res
                        .status(404)
                        .json({ message: 'Error getting folder contents' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    createFolder(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const id = (0, uuid_1.generateUuid)();
                const folder = Object.assign(Object.assign({}, req.body), { id });
                const result = yield folderService.createFolder(folder);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error creating folder' });
                }
            }
            catch (error) {
                const statusCode = 500;
                const message = 'Internal Server Error';
                return res.status(statusCode).json({ message });
            }
        });
    }
    deleteFolder(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { folderId } = req.params;
                const result = yield folderService.deleteFolder(folderId);
                if (result.success) {
                    return res.status(200).json({ message: 'Folder deleted successfully' });
                }
                else {
                    return res.status(404).json({ message: 'Error deleting folder' });
                }
            }
            catch (error) {
                const statusCode = 500;
                const message = 'Internal Server Error';
                return res.status(statusCode).json({ message });
            }
        });
    }
    getFolderPath(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { folderId } = req.params;
                const path = yield folderService.getFolderPath(folderId);
                return res.status(200).json({ path });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    moveFolder(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { folderId } = req.params;
                const { toParentId } = req.query;
                if (!toParentId) {
                    return res
                        .status(400)
                        .json({ message: 'Missing required field: toParentId' });
                }
                const result = yield folderService.moveFolder(folderId, toParentId);
                if (result) {
                    res
                        .status(200)
                        .json({ success: true, message: 'Folder moved successfully' });
                }
                else {
                    res.status(404).json({ message: 'Error moving folder' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                res.status(statusCode).json({ message });
            }
        });
    }
}
exports.default = new FolderController();
