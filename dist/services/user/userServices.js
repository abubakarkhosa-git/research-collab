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
exports.createSocialLogin = exports.findUserById = exports.getUserInfo = exports.findSocialLoginByUidAndProvider = exports.getSubscriptionLimits = exports.getCurrentSubscription = exports.checkSubscriptionTime = exports.getUserSubscriptionTimeFromDB = exports.updateUserInUsersTable = exports.setUserSubscriptionTime = exports.updateUserPassword = exports.findUserByEmail = exports.updateResetToken = exports.updatePassword = exports.createUser = exports.findUser = exports.updateEmailVerificationStatus = exports.findUserByResetToken = exports.ExistUser = void 0;
const erroHandler_1 = require("../../utils/erroHandler");
const supabase_1 = __importDefault(require("../db/supabase"));
const ExistUser = (model, data) => __awaiter(void 0, void 0, void 0, function* () {
    const response = yield supabase_1.default
        .getClient()
        .from(model)
        .select("*")
        .eq("email", data)
        .single();
    return response === null || response === void 0 ? void 0 : response.data;
});
exports.ExistUser = ExistUser;
const findUserByResetToken = (resetToken) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data, error } = yield supabase_1.default
            .getClient()
            .from("users")
            .select("id,email,subscription_plan,is_user_plan_active,stripe_customer_id,account_type")
            .eq("resetToken", resetToken);
        if (error) {
            console.error("Supabase error:", error.message);
            return null;
        }
        return data && data.length > 0 ? data[0] : null;
    }
    catch (err) {
        console.error("Error in findUserByResetToken:", err);
        return null;
    }
});
exports.findUserByResetToken = findUserByResetToken;
const updateEmailVerificationStatus = (email) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { error } = yield supabase_1.default
            .getClient()
            .from("users")
            .update({ is_email_verified: true, resetToken: null, token_expiry: null })
            .eq("email", email);
        if (error)
            throw new Error(error.message);
        return true;
    }
    catch (error) {
        throw new Error(`Error updating email verification status: ${error.message}`);
    }
});
exports.updateEmailVerificationStatus = updateEmailVerificationStatus;
const findUser = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
    if (error)
        return false;
    return !!data;
});
exports.findUser = findUser;
const createUser = (userDetails) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .insert([userDetails])
        .select()
        .single();
    if (error) {
        console.error("Error inserting user:", error.message);
        throw new Error(error.message);
    }
    return data;
});
exports.createUser = createUser;
const updatePassword = (email, hashedPassword) => __awaiter(void 0, void 0, void 0, function* () {
    const { error } = yield supabase_1.default
        .getClient()
        .from("users")
        .update({ password: hashedPassword, resetToken: null })
        .eq("email", email);
    if (error) {
        throw new erroHandler_1.AppError("Error updating password", 500);
    }
});
exports.updatePassword = updatePassword;
const updateResetToken = (email, resetToken, token_expiry) => __awaiter(void 0, void 0, void 0, function* () {
    const { error } = yield supabase_1.default
        .getClient()
        .from("users")
        .update({ resetToken, token_expiry })
        .eq("email", email);
    if (error) {
        throw new erroHandler_1.AppError("Error updating reset token", 500);
    }
});
exports.updateResetToken = updateResetToken;
const findUserByEmail = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
    if (error || !data) {
        return null;
    }
    return data;
});
exports.findUserByEmail = findUserByEmail;
const updateUserPassword = (userId, newPassword) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .update({ password: newPassword })
        .eq("id", userId)
        .single();
    if (error)
        throw new Error(error.message);
    return data;
});
exports.updateUserPassword = updateUserPassword;
const setUserSubscriptionTime = (subscriptionPlan) => __awaiter(void 0, void 0, void 0, function* () {
    const now = new Date();
    let endDate = new Date(now);
    if (subscriptionPlan === "free") {
        endDate.setDate(now.getDate() + 14);
    }
    else {
        throw new Error("This User have no subscription plan");
    }
    return {
        billingCycleStartDate: now.toISOString(),
        billingCycleEndDate: endDate.toISOString(),
    };
});
exports.setUserSubscriptionTime = setUserSubscriptionTime;
const updateUserInUsersTable = (userId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .update(updateData)
        .eq("id", userId)
        .select("id,email,subscription_plan,is_user_plan_active,stripe_customer_id,account_type")
        .single();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.updateUserInUsersTable = updateUserInUsersTable;
const getUserSubscriptionTimeFromDB = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data: subscriptions, error } = yield supabase_1.default
            .getClient()
            .from("Subscriptions")
            .select("*")
            .eq("user_id", userId)
            .order("billingCycleStartDate", { ascending: false })
            .limit(1);
        if (error) {
            throw new Error(error.message);
        }
        if (subscriptions.length === 0) {
            return {
                has_used_free_plan: false,
                subscription_plan: null,
                billingCycleStartDate: null,
                billingCycleEndDate: null,
                has_extended: false,
            };
        }
        const subscription = subscriptions[0];
        return {
            id: subscription === null || subscription === void 0 ? void 0 : subscription.id,
            has_used_free_plan: subscription === null || subscription === void 0 ? void 0 : subscription.has_used_free_plan,
            subscription_plan: subscription === null || subscription === void 0 ? void 0 : subscription.subscription_plan,
            billingCycleStartDate: subscription === null || subscription === void 0 ? void 0 : subscription.billingCycleStartDate,
            billingCycleEndDate: subscription === null || subscription === void 0 ? void 0 : subscription.billingCycleEndDate,
            has_extended: subscription === null || subscription === void 0 ? void 0 : subscription.has_extended,
        };
    }
    catch (error) {
        console.error("Error fetching user subscription time:", error);
        throw error;
    }
});
exports.getUserSubscriptionTimeFromDB = getUserSubscriptionTimeFromDB;
const checkSubscriptionTime = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data: subscriptions, error } = yield supabase_1.default
            .getClient()
            .from("Subscriptions")
            .select("*")
            .eq("user_id", userId)
            .order("billingCycleStartDate", { ascending: false })
            .limit(1);
        if (error) {
            throw new Error(error.message);
        }
        if (subscriptions.length === 0) {
            // return false
        }
        const subscription = subscriptions[0];
        return {
            billingCycleEndDate: subscription === null || subscription === void 0 ? void 0 : subscription.billingCycleEndDate,
        };
    }
    catch (error) {
        console.error("Error fetching user subscription time:", error);
        throw error;
    }
});
exports.checkSubscriptionTime = checkSubscriptionTime;
const getCurrentSubscription = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data: subscription, error } = yield supabase_1.default
            .getClient()
            .from("Subscriptions")
            .select("*")
            .eq("user_id", userId)
            .order("billingCycleStartDate", { ascending: false })
            // .eq('subscription_plan', 'free')
            .limit(1);
        if (error) {
            throw new Error(error.message);
        }
        return subscription[0];
    }
    catch (error) {
        console.error("Error fetching current subscription:", error);
        throw error;
    }
});
exports.getCurrentSubscription = getCurrentSubscription;
const getSubscriptionLimits = (subscriptionPlan) => {
    switch (subscriptionPlan) {
        case "free":
            return { numberOfUploads: 10, numberOfAILimits: 5 };
        case "standard-monthly":
            return { numberOfUploads: 100, numberOfAILimits: 50 };
        case "standard-yearly":
            return { numberOfUploads: 200, numberOfAILimits: 100 };
        default:
            throw new Error("Invalid subscription plan");
    }
};
exports.getSubscriptionLimits = getSubscriptionLimits;
const findSocialLoginByUidAndProvider = (uid, provider) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("socialLogin")
        .select("user_id")
        .eq("uid", uid)
        .eq("provider", provider)
        .single();
    if (error || !data) {
        return null;
    }
    return data;
});
exports.findSocialLoginByUidAndProvider = findSocialLoginByUidAndProvider;
const getUserInfo = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();
    if (error && error.code === "PGRST116") {
        throw new erroHandler_1.AppError("User not found", 404);
    }
    return data;
});
exports.getUserInfo = getUserInfo;
const findUserById = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("users")
        .select("id, email, subscription_plan, is_user_plan_active, stripe_customer_id,account_type")
        .eq("id", userId)
        .single();
    if (error && error.code === "PGRST116") {
        throw new erroHandler_1.AppError("User not found", 404);
    }
    return data;
});
exports.findUserById = findUserById;
const createSocialLogin = (socialLoginData) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("socialLogin")
        .insert(socialLoginData);
    if (error) {
        throw error;
    }
    return data;
});
exports.createSocialLogin = createSocialLogin;
