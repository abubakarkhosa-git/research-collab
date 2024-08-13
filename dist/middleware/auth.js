var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { MESSEGES } from "../constants/index.js";
import { verifyJwtToken } from "../utils/token.js";
import { AppError, handleError } from "../utils/erroHandler.js";
import { checkSubscriptionTime, findUserByEmail, findUserById, } from "../services/user/userServices.js";
export const isAuthorized = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const bearer = (_a = req === null || req === void 0 ? void 0 : req.headers) === null || _a === void 0 ? void 0 : _a.authorization;
        if (!bearer) {
            throw new AppError(MESSEGES.AUTHORIZATION_INVALID, 401);
        }
        const token = bearer.split(" ")[1] || "";
        if (!token) {
            throw new AppError(MESSEGES.AUTHORIZATION_TOKEN_NOT_FOUND, 401);
        }
        const decodeUser = yield verifyJwtToken(token);
        if (!decodeUser) {
            throw new AppError(MESSEGES.TOKEN_NOT_VERIFIED, 401);
        }
        const { email } = decodeUser || {};
        if (!email) {
            throw new AppError("Unauthorized access please Contact with the Administrator", 401);
        }
        const user = yield findUserByEmail(email);
        if (!user) {
            throw new AppError("User not Found", 401);
        }
        const userSubscriptionTime = yield checkSubscriptionTime(user === null || user === void 0 ? void 0 : user.id);
        if (userSubscriptionTime) {
            let currentDate = new Date();
            if (new Date(userSubscriptionTime.billingCycleEndDate) < currentDate) {
                throw new AppError(MESSEGES.USER_SUBSCRIPTION_PLAN_EXPIRED, 401);
            }
        }
        req.user_id = user.id;
        req.user = user;
        next();
    }
    catch (error) {
        const { statusCode, message } = handleError(error);
        res.status(statusCode).json({ message });
    }
});
export default isAuthorized;
export const isAuthorizedTeamOwner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const accountOwner = yield findUserById(user === null || user === void 0 ? void 0 : user.id);
        if (!accountOwner) {
            throw new AppError("User not authenticated", 401);
        }
        if (accountOwner.account_type === "owner") {
            return next();
        }
        throw new AppError("User is not authorized to access this resource", 403);
    }
    catch (error) {
        const { statusCode, message } = handleError(error);
        return res.status(statusCode).json({ isSuccess: false, message });
    }
});
