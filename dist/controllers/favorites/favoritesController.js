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
const favoritesService_1 = __importDefault(require("../../services/favorites/favoritesService"));
const favoritesService = new favoritesService_1.default();
class FavoritesController {
    getAllFavorites(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { userId } = req.params;
                const result = yield favoritesService.getUserFavorites(userId);
                if (result.success) {
                    return res.status(200).json(result.data);
                }
                else {
                    return res.status(404).json({ message: 'Error getting favorites' });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ message });
            }
        });
    }
    addToFavorites(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { userId, itemId, itemType } = req.body;
                if (!userId || !itemId || !itemType) {
                    return res.status(400).json({ message: 'Missing required fields' });
                }
                const result = yield favoritesService.addToFavorites(userId, itemId, itemType);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res.status(404).json({ message: 'Error adding to favorites' });
                }
            }
            catch (error) {
                const statusCode = 500;
                const message = 'Internal Server Error';
                return res.status(statusCode).json({ message });
            }
        });
    }
    deleteFromFavorites(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { favoriteId } = req.params;
                const result = yield favoritesService.deleteFromFavorites(favoriteId);
                if (result.success) {
                    return res.status(200).json(result);
                }
                else {
                    return res
                        .status(404)
                        .json({ message: 'Error deleting from favorites' });
                }
            }
            catch (error) {
                const statusCode = 500;
                const message = 'Internal Server Error';
                return res.status(statusCode).json({ message });
            }
        });
    }
}
exports.default = new FavoritesController();
