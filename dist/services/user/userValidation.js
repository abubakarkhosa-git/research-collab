"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResendEmailSchema = exports.changePasswordSchema = exports.validateSubscriptionPlan = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.subscriptionPlanSchema = exports.signInSchema = exports.signUpSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.signUpSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().label('Email'),
    password: joi_1.default.string().min(8).max(30).required().label('Password'),
    confirmPassword: joi_1.default.any()
        .valid(joi_1.default.ref('password'))
        .required()
        .label('Confirm Password')
        .messages({ 'any.only': 'Password and Confirm Password do not match' }),
    token: joi_1.default.string().optional().allow(""),
});
exports.signInSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().label('Email'),
    password: joi_1.default.string().min(8).max(30).required().label('Password'),
});
exports.subscriptionPlanSchema = joi_1.default.object({
    userId: joi_1.default.string().required().label('User ID'),
    subscriptionPlan: joi_1.default.string().valid("free", "monthly", "yearly").required().label('Subscription Plan'),
});
exports.forgotPasswordSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().label('Email'),
});
exports.resetPasswordSchema = joi_1.default.object({
    password: joi_1.default.string().min(8).max(30).required().label('New Password'),
    confirmPassword: joi_1.default.any()
        .valid(joi_1.default.ref('password'))
        .required()
        .label('Confirm Password')
        .messages({ 'any.only': 'Password and Confirm Password do not match' }),
});
exports.validateSubscriptionPlan = joi_1.default.object({
    subscriptionPlan: joi_1.default.string().valid("free"),
});
exports.changePasswordSchema = joi_1.default.object({
    password: joi_1.default.string().min(8).max(30).required(),
    newPassword: joi_1.default.string().min(8).max(30).required(),
});
exports.ResendEmailSchema = joi_1.default.object({
    email: joi_1.default.string().email().required().label('Email'),
});
