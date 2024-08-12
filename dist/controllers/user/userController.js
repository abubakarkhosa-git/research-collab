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
const nanoid_1 = require("nanoid");
const bcrypt_1 = __importDefault(require("bcrypt"));
const constants_1 = require("../../constants");
const userServices_1 = require("../../services/user/userServices");
const userValidation_1 = require("../../services/user/userValidation");
const email_1 = require("../../utils/email");
const erroHandler_1 = require("../../utils/erroHandler");
const stripe_1 = require("../../utils/stripe");
const token_1 = require("../../utils/token");
const config_1 = require("../../config");
const userSocialLogin_1 = require("../../services/user/userSocialLogin");
const subscriptionServices_1 = require("../../services/subscription/subscriptionServices");
class UserController {
    validate(schema, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { error } = schema.validate(data);
            if (error) {
                throw new erroHandler_1.AppError(error.details[0].message, 400);
            }
        });
    }
    signUp(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.signUpSchema, req.body);
                const { email, password } = req.body;
                const existingUser = yield (0, userServices_1.findUser)(email);
                if (existingUser) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_ALREADY_EXISTS, 400);
                }
                const hashedPassword = yield bcrypt_1.default.hash(password, 10);
                const stripeResponse = yield (0, stripe_1.createStripeCustomer)(email);
                const resetToken = (0, nanoid_1.nanoid)(100);
                const token_expiry = new Date(Date.now() + config_1.config.emailVerifyExpiry);
                yield (0, userServices_1.createUser)({
                    email,
                    password: hashedPassword,
                    resetToken,
                    token_expiry,
                    stripe_customer_id: stripeResponse,
                });
                yield (0, email_1.sendVerificationEmail)(email, resetToken, "accountVerification", next);
                return res
                    .status(201)
                    .send({ isSuccess: true, message: constants_1.MESSEGES.VERIFICATION_EMAIL_SENT });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    verifyEmail(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { token } = req.params;
                if (!token) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_TOKEN, 400);
                }
                const user = yield (0, userServices_1.findUserByResetToken)(token);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
                }
                if ((user === null || user === void 0 ? void 0 : user.token_expiry) < new Date()) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVITATION_EXPIRED, 400);
                }
                const accessToken = yield (0, token_1.generateToken)({
                    userId: user === null || user === void 0 ? void 0 : user.id,
                    email: user === null || user === void 0 ? void 0 : user.email,
                    account_type: user === null || user === void 0 ? void 0 : user.account_type,
                });
                const refreshToken = yield (0, token_1.generateRefreshToken)({
                    userId: user === null || user === void 0 ? void 0 : user.id,
                    email: user === null || user === void 0 ? void 0 : user.email,
                    account_type: user === null || user === void 0 ? void 0 : user.account_type,
                });
                yield (0, userServices_1.updateEmailVerificationStatus)(user.email);
                return res.status(201).send({
                    isSuccess: true,
                    message: constants_1.MESSEGES.EMAIL_VERIFIED,
                    data: { refreshToken, token: accessToken },
                    user,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    signIn(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.signInSchema, req.body);
                const { email, password } = req.body;
                const user = yield (0, userServices_1.ExistUser)("users", email);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
                }
                const isMatch = yield bcrypt_1.default.compare(password, user.password);
                if (!isMatch) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
                }
                if (!user.is_email_verified) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.EMAIL_NOT_VERIFIED, 403);
                }
                const token = yield (0, token_1.generateToken)({
                    userId: user.id,
                    email: user.email,
                    account_type: user.account_type,
                });
                const refreshToken = yield (0, token_1.generateRefreshToken)({
                    userId: user.id,
                    email: user.email,
                    account_type: user.account_type,
                });
                const userToSend = yield (0, userServices_1.findUserById)(user === null || user === void 0 ? void 0 : user.id);
                const userSubscriptionTime = yield (0, userServices_1.getUserSubscriptionTimeFromDB)(user === null || user === void 0 ? void 0 : user.id);
                return res.status(200).send({
                    isSuccess: true,
                    message: constants_1.MESSEGES.SIGNIN_SUCCESSFUL,
                    data: {
                        token,
                        refreshToken,
                        user: Object.assign(Object.assign({}, userToSend), { subscription: userSubscriptionTime }),
                    },
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    forgotPassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.forgotPasswordSchema, req.body);
                const { email } = req.body;
                const user = yield (0, userServices_1.ExistUser)("users", email);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_NOT_FOUND, 404);
                }
                const resetToken = (0, nanoid_1.nanoid)(100);
                const token_expiry = new Date(Date.now() + 10 * 60 * 1000);
                yield (0, userServices_1.updateResetToken)(email, resetToken, token_expiry);
                yield (0, email_1.sendVerificationEmail)(email, resetToken, "accountForgotPassword", next);
                return res
                    .status(200)
                    .send({ isSuccess: true, message: constants_1.MESSEGES.PASSWORD_RESET_EMAIL_SENT });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    resetPassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { token } = req.params;
                yield this.validate(userValidation_1.resetPasswordSchema, req.body);
                const { password } = req.body;
                const user = yield (0, userServices_1.findUserByResetToken)(token);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
                }
                const hashedPassword = yield bcrypt_1.default.hash(password, 10);
                yield (0, userServices_1.updatePassword)(user.email, hashedPassword);
                return res.status(200).send({
                    isSuccess: true,
                    message: constants_1.MESSEGES.PASSWORD_CHANGED_SUCCESSFULLY,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    resendEmailVerify(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.ResendEmailSchema, req.body);
                const { email } = req.body;
                const user = yield (0, userServices_1.ExistUser)("users", email);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_NOT_FOUND, 404);
                }
                const resetToken = (0, nanoid_1.nanoid)(100);
                const token_expiry = new Date(Date.now() + 10 * 60 * 1000);
                yield (0, userServices_1.updateResetToken)(email, resetToken, token_expiry);
                yield (0, email_1.sendVerificationEmail)(email, resetToken, "accountVerification", next);
                return res.status(201).json({
                    isSuccess: true,
                    message: constants_1.MESSEGES.EMAIL_SENT,
                    data: { email },
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    changePassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.changePasswordSchema, req.body);
                const { newPassword, password } = req.body;
                const userId = req.user_id;
                const user = yield (0, userServices_1.getUserInfo)(userId);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                console.log(user);
                const match = yield bcrypt_1.default.compare(password, user.password);
                console.log(match);
                if (!match) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.PASSWORD_INVALID, 400);
                }
                const hashedPassword = yield bcrypt_1.default.hash(newPassword, 10);
                console.log(hashedPassword);
                yield (0, userServices_1.updateUserPassword)(user.id, hashedPassword);
                return res
                    .status(201)
                    .send({ isSuccess: true, message: constants_1.MESSEGES.PASSWORD_RESET_SUCCESS });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateUserSubscriptionPlan(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(userValidation_1.validateSubscriptionPlan, req.body);
                const userId = req.user_id;
                const { subscriptionPlan } = req.body;
                const user = yield (0, userServices_1.findUserById)(userId);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                const currentSubscription = yield (0, userServices_1.getCurrentSubscription)(userId);
                if (subscriptionPlan === "free" &&
                    (currentSubscription === null || currentSubscription === void 0 ? void 0 : currentSubscription.has_used_free_plan)) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_SUBSCRIPTION_PLAN, 400);
                }
                const userSubscriptionTime = yield (0, userServices_1.setUserSubscriptionTime)(subscriptionPlan);
                const { numberOfUploads, numberOfAILimits } = (0, userServices_1.getSubscriptionLimits)(subscriptionPlan);
                const userSubscription = yield (0, subscriptionServices_1.createSubscription)("Subscriptions", {
                    user_id: userId,
                    subscription_plan: subscriptionPlan,
                    has_used_free_plan: subscriptionPlan === "free"
                        ? true
                        : currentSubscription === null || currentSubscription === void 0 ? void 0 : currentSubscription.has_used_free_plan,
                    billingCycleStartDate: userSubscriptionTime.billingCycleStartDate,
                    billingCycleEndDate: userSubscriptionTime.billingCycleEndDate,
                    numberOfUploads: numberOfUploads,
                    numberOfAILimits: numberOfAILimits,
                });
                yield (0, email_1.sendEmail)(user.email, "subscriptionPlan", subscriptionPlan);
                const updatedUser = yield (0, userServices_1.updateUserInUsersTable)(userId, {
                    subscription_plan: subscriptionPlan,
                    is_user_plan_active: true,
                });
                return res.status(200).send({
                    isSuccess: true,
                    message: constants_1.MESSEGES.SUBSCRIPTION_PLAN_SUCCESSFULL,
                    updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: userSubscription }),
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    extendUserSubscriptionPlan(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user_id;
                const user = yield (0, userServices_1.findUserById)(userId);
                if (!user) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                const currentSubscription = yield (0, userServices_1.getCurrentSubscription)(userId);
                if (currentSubscription.has_extended) {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.SUBSCRIPTION_EXTENSION_ALREADY_USED, 400);
                }
                const currentEndDate = new Date(currentSubscription.billingCycleEndDate);
                const newEndDate = new Date(currentEndDate);
                newEndDate.setDate(currentEndDate.getDate() + 7);
                console.log(newEndDate);
                let updatedSubscription;
                if (currentSubscription.subscription_plan === "free") {
                    updatedSubscription = yield (0, subscriptionServices_1.updateSubscription)(userId, newEndDate.toISOString());
                }
                else {
                    throw new erroHandler_1.AppError(constants_1.MESSEGES.USER_FREE_SUBSCRIPTION_PLAN_EXTENSION, 400);
                }
                let subscriptionPlan = "free";
                const updatedUser = yield (0, userServices_1.updateUserInUsersTable)(userId, {
                    subscription_plan: subscriptionPlan,
                    is_user_plan_active: true,
                });
                return res.status(200).send({
                    isSuccess: true,
                    message: constants_1.MESSEGES.SUBSCRIPTION_EXTENDED_SUCCESSFULLY,
                    updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: updatedSubscription }),
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    socialLogin(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            const { provider, token } = req.body;
            try {
                let userObj;
                if (provider === "google") {
                    userObj = yield (0, userSocialLogin_1.verifyGoogleIdToken)(token);
                }
                else if (provider === "microsoft") {
                    userObj = yield (0, userSocialLogin_1.getMicrosoftUserInfo)(token);
                }
                else if (provider === "facebook")
                    userObj = yield (0, userSocialLogin_1.getFacebookUserinfo)(token);
                else {
                    throw new erroHandler_1.AppError("Invalid Social Provider", 400);
                }
                if (!userObj) {
                    throw new erroHandler_1.AppError("Invalid OAuth.", 400);
                }
                const existSocialLogin = yield (0, userServices_1.findSocialLoginByUidAndProvider)(userObj.sub || userObj.id, provider);
                if (existSocialLogin) {
                    const existingUser = yield (0, userServices_1.findUserById)(existSocialLogin.user_id);
                    const userSubscriptionTime = yield (0, userServices_1.getUserSubscriptionTimeFromDB)(existingUser === null || existingUser === void 0 ? void 0 : existingUser.id);
                    const token = yield (0, token_1.generateToken)({
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser.id,
                        email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email,
                        account_type: existingUser === null || existingUser === void 0 ? void 0 : existingUser.account_type,
                    });
                    const refreshToken = yield (0, token_1.generateRefreshToken)({
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser.id,
                        email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email,
                        account_type: existingUser === null || existingUser === void 0 ? void 0 : existingUser.account_type,
                    });
                    return res.status(200).json({
                        isSuccess: true,
                        user: Object.assign(Object.assign({}, existingUser), { subscription: userSubscriptionTime }),
                        token,
                        refreshToken,
                        message: constants_1.MESSEGES.USER_SIGN_IN,
                    });
                }
                else {
                    let userId;
                    const existingEmailUser = yield (0, userServices_1.findUserByEmail)(userObj === null || userObj === void 0 ? void 0 : userObj.email);
                    if (existingEmailUser) {
                        userId = existingEmailUser.id;
                    }
                    else {
                        const stripeResponse = yield (0, stripe_1.createStripeCustomer)(userObj === null || userObj === void 0 ? void 0 : userObj.email);
                        const newUser = yield (0, userServices_1.createUser)({
                            email: userObj.email,
                            is_email_verified: true,
                            stripe_customer_id: stripeResponse,
                        });
                        userId = newUser.id;
                    }
                    const userSubscriptionTime = yield (0, userServices_1.getUserSubscriptionTimeFromDB)(userId);
                    yield (0, userServices_1.createSocialLogin)({
                        uid: userObj.id || userObj.sub,
                        provider,
                        user_id: userId,
                    });
                    const userToSend = yield (0, userServices_1.findUserById)(userId);
                    const token = yield (0, token_1.generateToken)({
                        userId: userToSend.id,
                        email: userToSend.email,
                        account_type: userToSend.account_type,
                    });
                    const refreshToken = yield (0, token_1.generateRefreshToken)({
                        userId: userToSend.id,
                        email: userToSend.email,
                        account_type: userToSend.account_type,
                    });
                    return res.status(200).json({
                        isSuccess: true,
                        user: Object.assign(Object.assign({}, userToSend), { subscription: userSubscriptionTime }),
                        token,
                        refreshToken,
                        message: constants_1.MESSEGES.USER_SIGN_IN,
                    });
                }
            }
            catch (error) {
                console.log(error);
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
exports.default = UserController;
