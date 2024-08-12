"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const tagsController_1 = __importDefault(require("../controllers/tags/tagsController"));
const router = express_1.default.Router();
// Get all user tags
router.get('/user/:userId', tagsController_1.default.getTags);
// Create tag
router.post('/', tagsController_1.default.createTag);
// Update tag
router.put('/:tagId', tagsController_1.default.updateTag);
// Delete tag
router.delete('/:tagId', tagsController_1.default.deleteTag);
// Add tag to file
router.post('/addTagToFile', tagsController_1.default.addTagToFile);
// Remove tag from file
router.post('/removeTagFromFile', tagsController_1.default.removeTagFromFile);
exports.default = router;
