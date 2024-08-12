"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pdfService_1 = __importDefault(require("../../services/pdf/pdfService"));
const pdfService = new pdfService_1.default();
class PdfController {
}
exports.default = new PdfController();
