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
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuthorizedTeamOwner = exports.isAuthorized = void 0;
const index_js_1 = require("../constants/index.js");
const token_js_1 = require("../utils/token.js");
const erroHandler_1 = require("../utils/erroHandler");
const userServices_1 = require("../services/user/userServices");
const isAuthorized = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const bearer = (_a = req === null || req === void 0 ? void 0 : req.headers) === null || _a === void 0 ? void 0 : _a.authorization;
        if (!bearer) {
            throw new erroHandler_1.AppError(index_js_1.MESSEGES.AUTHORIZATION_INVALID, 401);
        }
        const token = bearer.split(" ")[1] || "";
        if (!token) {
            throw new erroHandler_1.AppError(index_js_1.MESSEGES.AUTHORIZATION_TOKEN_NOT_FOUND, 401);
        }
        const decodeUser = yield (0, token_js_1.verifyJwtToken)(token);
        if (!decodeUser) {
            throw new erroHandler_1.AppError(index_js_1.MESSEGES.TOKEN_NOT_VERIFIED, 401);
        }
        const { email } = decodeUser || {};
        if (!email) {
            throw new erroHandler_1.AppError("Unauthorized access please Contact with the Administrator", 401);
        }
        const user = yield (0, userServices_1.findUserByEmail)(email);
        if (!user) {
            throw new erroHandler_1.AppError("User not Found", 401);
        }
        const userSubscriptionTime = yield (0, userServices_1.checkSubscriptionTime)(user === null || user === void 0 ? void 0 : user.id);
        if (userSubscriptionTime) {
            let currentDate = new Date();
            if (new Date(userSubscriptionTime.billingCycleEndDate) < currentDate) {
                throw new erroHandler_1.AppError(index_js_1.MESSEGES.USER_SUBSCRIPTION_PLAN_EXPIRED, 401);
            }
        }
        req.user_id = user.id;
        req.user = user;
        next();
    }
    catch (error) {
        const { statusCode, message } = (0, erroHandler_1.handleError)(error);
        res.status(statusCode).json({ message });
    }
});
exports.isAuthorized = isAuthorized;
exports.default = exports.isAuthorized;
const isAuthorizedTeamOwner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const accountOwner = yield (0, userServices_1.findUserById)(user === null || user === void 0 ? void 0 : user.id);
        if (!accountOwner) {
            throw new erroHandler_1.AppError("User not authenticated", 401);
        }
        if (accountOwner.account_type === "owner") {
            return next();
        }
        throw new erroHandler_1.AppError("User is not authorized to access this resource", 403);
    }
    catch (error) {
        const { statusCode, message } = (0, erroHandler_1.handleError)(error);
        return res.status(statusCode).json({ isSuccess: false, message });
    }
});
exports.isAuthorizedTeamOwner = isAuthorizedTeamOwner;
