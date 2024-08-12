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
exports.generateToken = generateToken;
exports.generateRefreshToken = generateRefreshToken;
exports.verifyJwtToken = verifyJwtToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_js_1 = require("../config/index.js");
function generateToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        const expiresIn = 7 * 24 * 60 * 60;
        const token = yield jsonwebtoken_1.default.sign(payload, index_js_1.config.secrets.jwtSecretKey, {
            expiresIn: expiresIn,
        });
        return token;
    });
}
function generateRefreshToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        const expiresIn = 7 * 24 * 60 * 60;
        try {
            const token = yield jsonwebtoken_1.default.sign(payload, index_js_1.config.secrets.jwtSecretKey, {
                expiresIn: expiresIn,
            });
            return token;
        }
        catch (error) {
            console.error("Error generating token:", error);
            throw error;
        }
    });
}
function verifyJwtToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        return jsonwebtoken_1.default.verify(payload, index_js_1.config.secrets.jwtSecretKey);
    });
}
