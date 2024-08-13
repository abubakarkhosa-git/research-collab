var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { nanoid } from "nanoid";
import bcrypt from "bcrypt";
import { MESSEGES } from "../../constants/index.js";
import { createSocialLogin, createUser, ExistUser, findSocialLoginByUidAndProvider, findUser, findUserByEmail, findUserById, findUserByResetToken, getCurrentSubscription, getSubscriptionLimits, getUserInfo, getUserSubscriptionTimeFromDB, setUserSubscriptionTime, updateEmailVerificationStatus, updatePassword, updateResetToken, updateUserInUsersTable, updateUserPassword, } from "../../services/user/userServices.js";
import { resetPasswordSchema, forgotPasswordSchema, signUpSchema, signInSchema, ResendEmailSchema, changePasswordSchema, validateSubscriptionPlan, } from "../../services/user/userValidation.js";
import { sendEmail, sendVerificationEmail } from "../../utils/email.js";
import { AppError, handleError } from "../../utils/erroHandler.js";
import { createStripeCustomer } from "../../utils/stripe.js";
import { generateRefreshToken, generateToken } from "../../utils/token.js";
import { config } from "../../config/index.js";
import { getFacebookUserinfo, getMicrosoftUserInfo, verifyGoogleIdToken, } from "../../services/user/userSocialLogin.js";
import { createSubscription, updateSubscription, } from "../../services/subscription/subscriptionServices.js";
class UserController {
    validate(schema, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { error } = schema.validate(data);
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }
        });
    }
    signUp(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(signUpSchema, req.body);
                const { email, password } = req.body;
                const existingUser = yield findUser(email);
                if (existingUser) {
                    throw new AppError(MESSEGES.USER_ALREADY_EXISTS, 400);
                }
                const hashedPassword = yield bcrypt.hash(password, 10);
                const stripeResponse = yield createStripeCustomer(email);
                const resetToken = nanoid(100);
                const token_expiry = new Date(Date.now() + config.emailVerifyExpiry);
                yield createUser({
                    email,
                    password: hashedPassword,
                    resetToken,
                    token_expiry,
                    stripe_customer_id: stripeResponse,
                });
                yield sendVerificationEmail(email, resetToken, "accountVerification", next);
                return res
                    .status(201)
                    .send({ isSuccess: true, message: MESSEGES.VERIFICATION_EMAIL_SENT });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    verifyEmail(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { token } = req.params;
                if (!token) {
                    throw new AppError(MESSEGES.INVALID_TOKEN, 400);
                }
                const user = yield findUserByResetToken(token);
                if (!user) {
                    throw new AppError(MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
                }
                if ((user === null || user === void 0 ? void 0 : user.token_expiry) < new Date()) {
                    throw new AppError(MESSEGES.INVITATION_EXPIRED, 400);
                }
                const accessToken = yield generateToken({
                    userId: user === null || user === void 0 ? void 0 : user.id,
                    email: user === null || user === void 0 ? void 0 : user.email,
                    account_type: user === null || user === void 0 ? void 0 : user.account_type,
                });
                const refreshToken = yield generateRefreshToken({
                    userId: user === null || user === void 0 ? void 0 : user.id,
                    email: user === null || user === void 0 ? void 0 : user.email,
                    account_type: user === null || user === void 0 ? void 0 : user.account_type,
                });
                yield updateEmailVerificationStatus(user.email);
                return res.status(201).send({
                    isSuccess: true,
                    message: MESSEGES.EMAIL_VERIFIED,
                    data: { refreshToken, token: accessToken },
                    user,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    signIn(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(signInSchema, req.body);
                const { email, password } = req.body;
                const user = yield ExistUser("users", email);
                if (!user) {
                    throw new AppError(MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
                }
                const isMatch = yield bcrypt.compare(password, user.password);
                if (!isMatch) {
                    throw new AppError(MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
                }
                if (!user.is_email_verified) {
                    throw new AppError(MESSEGES.EMAIL_NOT_VERIFIED, 403);
                }
                const token = yield generateToken({
                    userId: user.id,
                    email: user.email,
                    account_type: user.account_type,
                });
                const refreshToken = yield generateRefreshToken({
                    userId: user.id,
                    email: user.email,
                    account_type: user.account_type,
                });
                const userToSend = yield findUserById(user === null || user === void 0 ? void 0 : user.id);
                const userSubscriptionTime = yield getUserSubscriptionTimeFromDB(user === null || user === void 0 ? void 0 : user.id);
                return res.status(200).send({
                    isSuccess: true,
                    message: MESSEGES.SIGNIN_SUCCESSFUL,
                    data: {
                        token,
                        refreshToken,
                        user: Object.assign(Object.assign({}, userToSend), { subscription: userSubscriptionTime }),
                    },
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    forgotPassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(forgotPasswordSchema, req.body);
                const { email } = req.body;
                const user = yield ExistUser("users", email);
                if (!user) {
                    throw new AppError(MESSEGES.USER_NOT_FOUND, 404);
                }
                const resetToken = nanoid(100);
                const token_expiry = new Date(Date.now() + 10 * 60 * 1000);
                yield updateResetToken(email, resetToken, token_expiry);
                yield sendVerificationEmail(email, resetToken, "accountForgotPassword", next);
                return res
                    .status(200)
                    .send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_EMAIL_SENT });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    resetPassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { token } = req.params;
                yield this.validate(resetPasswordSchema, req.body);
                const { password } = req.body;
                const user = yield findUserByResetToken(token);
                if (!user) {
                    throw new AppError(MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
                }
                const hashedPassword = yield bcrypt.hash(password, 10);
                yield updatePassword(user.email, hashedPassword);
                return res.status(200).send({
                    isSuccess: true,
                    message: MESSEGES.PASSWORD_CHANGED_SUCCESSFULLY,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    resendEmailVerify(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(ResendEmailSchema, req.body);
                const { email } = req.body;
                const user = yield ExistUser("users", email);
                if (!user) {
                    throw new AppError(MESSEGES.USER_NOT_FOUND, 404);
                }
                const resetToken = nanoid(100);
                const token_expiry = new Date(Date.now() + 10 * 60 * 1000);
                yield updateResetToken(email, resetToken, token_expiry);
                yield sendVerificationEmail(email, resetToken, "accountVerification", next);
                return res.status(201).json({
                    isSuccess: true,
                    message: MESSEGES.EMAIL_SENT,
                    data: { email },
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    changePassword(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(changePasswordSchema, req.body);
                const { newPassword, password } = req.body;
                const userId = req.user_id;
                const user = yield getUserInfo(userId);
                if (!user) {
                    throw new AppError(MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                console.log(user);
                const match = yield bcrypt.compare(password, user.password);
                console.log(match);
                if (!match) {
                    throw new AppError(MESSEGES.PASSWORD_INVALID, 400);
                }
                const hashedPassword = yield bcrypt.hash(newPassword, 10);
                console.log(hashedPassword);
                yield updateUserPassword(user.id, hashedPassword);
                return res
                    .status(201)
                    .send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_SUCCESS });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateUserSubscriptionPlan(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.validate(validateSubscriptionPlan, req.body);
                const userId = req.user_id;
                const { subscriptionPlan } = req.body;
                const user = yield findUserById(userId);
                if (!user) {
                    throw new AppError(MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                const currentSubscription = yield getCurrentSubscription(userId);
                if (subscriptionPlan === "free" &&
                    (currentSubscription === null || currentSubscription === void 0 ? void 0 : currentSubscription.has_used_free_plan)) {
                    throw new AppError(MESSEGES.USER_SUBSCRIPTION_PLAN, 400);
                }
                const userSubscriptionTime = yield setUserSubscriptionTime(subscriptionPlan);
                const { numberOfUploads, numberOfAILimits } = getSubscriptionLimits(subscriptionPlan);
                const userSubscription = yield createSubscription("Subscriptions", {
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
                yield sendEmail(user.email, "subscriptionPlan", subscriptionPlan);
                const updatedUser = yield updateUserInUsersTable(userId, {
                    subscription_plan: subscriptionPlan,
                    is_user_plan_active: true,
                });
                return res.status(200).send({
                    isSuccess: true,
                    message: MESSEGES.SUBSCRIPTION_PLAN_SUCCESSFULL,
                    updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: userSubscription }),
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    extendUserSubscriptionPlan(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user_id;
                const user = yield findUserById(userId);
                if (!user) {
                    throw new AppError(MESSEGES.USER_DOES_NOT_EXIST, 400);
                }
                const currentSubscription = yield getCurrentSubscription(userId);
                if (currentSubscription.has_extended) {
                    throw new AppError(MESSEGES.SUBSCRIPTION_EXTENSION_ALREADY_USED, 400);
                }
                const currentEndDate = new Date(currentSubscription.billingCycleEndDate);
                const newEndDate = new Date(currentEndDate);
                newEndDate.setDate(currentEndDate.getDate() + 7);
                console.log(newEndDate);
                let updatedSubscription;
                if (currentSubscription.subscription_plan === "free") {
                    updatedSubscription = yield updateSubscription(userId, newEndDate.toISOString());
                }
                else {
                    throw new AppError(MESSEGES.USER_FREE_SUBSCRIPTION_PLAN_EXTENSION, 400);
                }
                let subscriptionPlan = "free";
                const updatedUser = yield updateUserInUsersTable(userId, {
                    subscription_plan: subscriptionPlan,
                    is_user_plan_active: true,
                });
                return res.status(200).send({
                    isSuccess: true,
                    message: MESSEGES.SUBSCRIPTION_EXTENDED_SUCCESSFULLY,
                    updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: updatedSubscription }),
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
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
                    userObj = yield verifyGoogleIdToken(token);
                }
                else if (provider === "microsoft") {
                    userObj = yield getMicrosoftUserInfo(token);
                }
                else if (provider === "facebook")
                    userObj = yield getFacebookUserinfo(token);
                else {
                    throw new AppError("Invalid Social Provider", 400);
                }
                if (!userObj) {
                    throw new AppError("Invalid OAuth.", 400);
                }
                const existSocialLogin = yield findSocialLoginByUidAndProvider(userObj.sub || userObj.id, provider);
                if (existSocialLogin) {
                    const existingUser = yield findUserById(existSocialLogin.user_id);
                    const userSubscriptionTime = yield getUserSubscriptionTimeFromDB(existingUser === null || existingUser === void 0 ? void 0 : existingUser.id);
                    const token = yield generateToken({
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser.id,
                        email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email,
                        account_type: existingUser === null || existingUser === void 0 ? void 0 : existingUser.account_type,
                    });
                    const refreshToken = yield generateRefreshToken({
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser.id,
                        email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email,
                        account_type: existingUser === null || existingUser === void 0 ? void 0 : existingUser.account_type,
                    });
                    return res.status(200).json({
                        isSuccess: true,
                        user: Object.assign(Object.assign({}, existingUser), { subscription: userSubscriptionTime }),
                        token,
                        refreshToken,
                        message: MESSEGES.USER_SIGN_IN,
                    });
                }
                else {
                    let userId;
                    const existingEmailUser = yield findUserByEmail(userObj === null || userObj === void 0 ? void 0 : userObj.email);
                    if (existingEmailUser) {
                        userId = existingEmailUser.id;
                    }
                    else {
                        const stripeResponse = yield createStripeCustomer(userObj === null || userObj === void 0 ? void 0 : userObj.email);
                        const newUser = yield createUser({
                            email: userObj.email,
                            is_email_verified: true,
                            stripe_customer_id: stripeResponse,
                        });
                        userId = newUser.id;
                    }
                    const userSubscriptionTime = yield getUserSubscriptionTimeFromDB(userId);
                    yield createSocialLogin({
                        uid: userObj.id || userObj.sub,
                        provider,
                        user_id: userId,
                    });
                    const userToSend = yield findUserById(userId);
                    const token = yield generateToken({
                        userId: userToSend.id,
                        email: userToSend.email,
                        account_type: userToSend.account_type,
                    });
                    const refreshToken = yield generateRefreshToken({
                        userId: userToSend.id,
                        email: userToSend.email,
                        account_type: userToSend.account_type,
                    });
                    return res.status(200).json({
                        isSuccess: true,
                        user: Object.assign(Object.assign({}, userToSend), { subscription: userSubscriptionTime }),
                        token,
                        refreshToken,
                        message: MESSEGES.USER_SIGN_IN,
                    });
                }
            }
            catch (error) {
                console.log(error);
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
export default UserController;
