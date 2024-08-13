var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
export function generateToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        const expiresIn = 7 * 24 * 60 * 60;
        const token = yield jwt.sign(payload, config.secrets.jwtSecretKey, {
            expiresIn: expiresIn,
        });
        return token;
    });
}
export function generateRefreshToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        const expiresIn = 7 * 24 * 60 * 60;
        try {
            const token = yield jwt.sign(payload, config.secrets.jwtSecretKey, {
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
export function verifyJwtToken(payload) {
    return __awaiter(this, void 0, void 0, function* () {
        return jwt.verify(payload, config.secrets.jwtSecretKey);
    });
}
