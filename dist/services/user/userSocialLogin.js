var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import axios from "axios";
import { AppError } from "../../utils/erroHandler.js";
export function verifyGoogleIdToken(accessToken) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const response = yield axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        }
        catch (error) {
            console.error("Error fetching user info:", error.response ? error.response.data : error.message);
            throw new AppError("Failed to fetch user info", 400);
        }
    });
}
export function getMicrosoftUserInfo(accessToken) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const response = yield axios.get("https://graph.microsoft.com/v1.0/me", {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        }
        catch (error) {
            console.error("Error fetching user info:", error.response ? error.response.data : error.message);
            throw new AppError("Failed to fetch user info", 400);
        }
    });
}
export const getFacebookUserinfo = (accessToken) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield axios.get("https://graph.facebook.com/me", {
            params: {
                access_token: accessToken,
                fields: "email, id, name",
            },
        });
        return response.data;
    }
    catch (error) {
        console.error("Error fetching user info:", error.response ? error.response.data : error.message);
        throw new AppError("Failed to fetch user info", 400);
    }
});
