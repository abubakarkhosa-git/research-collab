"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const favoritesController_1 = __importDefault(require("@controllers/favorites/favoritesController"));
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get('/user/:userId', favoritesController_1.default.getAllFavorites);
router.post('/', favoritesController_1.default.addToFavorites);
router.delete('/:favoriteId', favoritesController_1.default.deleteFromFavorites);
exports.default = router;
