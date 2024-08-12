"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSubscriptionSchema = exports.stripeCustomerUpdateSchema = exports.subscriptionSchema = exports.portalSessionSchema = exports.checkoutSessionSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.checkoutSessionSchema = joi_1.default.object({
    lookupKey: joi_1.default.string().required().messages({
        "any.required": "lookupKey is required",
        "string.base": "lookupKey should be a string",
    }),
});
exports.portalSessionSchema = joi_1.default.object({
    customerId: joi_1.default.string().required().messages({
        "any.required": "customerId is required",
        "string.base": "customerId should be a string",
    }),
});
exports.subscriptionSchema = joi_1.default.object({
    billingCycleStartDate: joi_1.default.number().required().messages({
        "any.required": "billingCycleStartDate is required",
        "number.base": "billingCycleStartDate should be a number",
    }),
    billingCycleEndDate: joi_1.default.number().required().messages({
        "any.required": "billingCycleEndDate is required",
        "number.base": "billingCycleEndDate should be a number",
    }),
    stripeSubscriptionid: joi_1.default.string().required().messages({
        "any.required": "stripeSubscriptionId is required",
        "string.base": "stripeSubscriptionId should be a string",
    }),
    planId: joi_1.default.string().required().messages({
        "any.required": "planId is required",
        "string.base": "planId should be a string",
    }),
});
exports.stripeCustomerUpdateSchema = joi_1.default.object({
    address1: joi_1.default.string().required(),
    address2: joi_1.default.string().required(),
    city: joi_1.default.string().required(),
    postalCode: joi_1.default.string().required(),
    country: joi_1.default.string().required(),
    state: joi_1.default.string().required(),
});
exports.createSubscriptionSchema = joi_1.default.object({
    sessionId: joi_1.default.string().required(),
});
