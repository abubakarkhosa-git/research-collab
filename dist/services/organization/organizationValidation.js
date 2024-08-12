"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllNotification = exports.updateOrganizationSchema = exports.createOrganizationSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.createOrganizationSchema = joi_1.default.object({
    name: joi_1.default.string().min(3).max(100).required(),
    description: joi_1.default.string().max(1500).optional().allow(""),
    phone: joi_1.default.string().max(20).optional().allow(""),
    email: joi_1.default.string().email().optional().allow(""),
});
exports.updateOrganizationSchema = joi_1.default.object({
    organizationId: joi_1.default.number().required(),
    name: joi_1.default.string().min(3).max(30).required(),
    description: joi_1.default.string().max(500).optional().allow(""),
    phone: joi_1.default.string().min(10).max(15).optional().allow(""),
    email: joi_1.default.string().email().optional().allow(""),
});
exports.getAllNotification = joi_1.default.object({
    pageNo: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).default(10),
});
