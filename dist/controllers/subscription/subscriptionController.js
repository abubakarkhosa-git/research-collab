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
const erroHandler_1 = require("../../utils/erroHandler");
const subscriptionValidation_1 = require("../../services/subscription/subscriptionValidation");
const subscriptionServices_1 = require("../../services/subscription/subscriptionServices");
const stripe_1 = require("../../utils/stripe");
const index_1 = require("../../constants/index");
const userServices_1 = require("../../services/user/userServices");
const email_1 = require("../../utils/email");
class SubscriptionController {
    validate(schema, data) {
        const { error } = schema.validate(data);
        if (error) {
            throw new erroHandler_1.AppError(error.details[0].message, 400);
        }
    }
    createCheckoutSession(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(subscriptionValidation_1.checkoutSessionSchema, req.body);
                const user = req.user;
                const customer = yield (0, userServices_1.findUserById)(user === null || user === void 0 ? void 0 : user.id);
                const sessionURL = yield (0, stripe_1.checkoutSession)(req.body.lookupKey, {
                    customer: customer === null || customer === void 0 ? void 0 : customer.stripe_customer_id,
                    customer_email: customer === null || customer === void 0 ? void 0 : customer.email,
                });
                return res.status(201).send({
                    isSuccess: true,
                    message: index_1.MESSEGES.STRIPE_PAYMENT_SUCCESS,
                    sessionURL,
                });
            }
            catch (error) {
                console.log(error);
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).send({ isSuccess: false, message });
            }
        });
    }
    createPortalSession(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(subscriptionValidation_1.portalSessionSchema, req.body);
                const portalURL = yield (0, stripe_1.portalSession)(req.body.customerId);
                return res.status(201).send({
                    isSuccess: true,
                    message: index_1.MESSEGES.STRIPE_PAYMENT_SUCCESS,
                    portalURL,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).send({ isSuccess: false, message });
            }
        });
    }
    stripeCustomerDetailsUpdate(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(subscriptionValidation_1.stripeCustomerUpdateSchema, req.body);
                const { address_1, address_2, city, postal_code, country, state } = req.body;
                const user = req.user;
                const customerData = yield (0, stripe_1.stirpeCustomerUpdate)(user.stripe_customer_id, {
                    line1: address_1,
                    line2: address_2,
                    city,
                    postal_code: postal_code,
                    country,
                    state,
                });
                if (!customerData) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.COULD_NOT_UPDATE_CUSTOMER_DETAILS, 400);
                }
                return res.status(201).send({
                    isSuccess: true,
                    message: index_1.MESSEGES.STIPE_CUSTOMER_UPDATE_SUCCESS,
                });
            }
            catch (error) {
                console.error("Error in stripeCustomerDetailsUpdate:", error);
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).send({ isSuccess: false, message });
            }
        });
    }
    subscriptions(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const { object } = req.body.data || {};
                const user = req.user;
                const userId = user === null || user === void 0 ? void 0 : user.id;
                if (req.body.type === "customer.subscription.created") {
                    let requiredFields = {
                        billingCycleStartDate: object.current_period_start,
                        billingCycleEndDate: object.current_period_end,
                        stripesubscriptionid: object.id,
                        planId: object.plan.id,
                        subscription_plan: (_b = (_a = object.items.data[0]) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.lookup_key,
                        status: true,
                        price: object.items.data[0].price.id,
                        user_id: userId,
                    };
                    requiredFields.billingCycleStartDate = new Date(object.current_period_start * 1000);
                    requiredFields.billingCycleEndDate = new Date(object.current_period_end * 1000);
                    const subscriptionExists = yield (0, subscriptionServices_1.getSubscriptionByConditions)("Subscriptions", {
                        stripesubscriptionid: requiredFields.stripesubscriptionid,
                        user_id: userId,
                    });
                    if (subscriptionExists.status === true) {
                        throw new erroHandler_1.AppError(index_1.MESSEGES.SUBSCRIPTION_ALREADY_EXISTS, 400);
                    }
                    const subscription = yield (0, subscriptionServices_1.createSubscription)("Subscriptions", requiredFields);
                    yield (0, email_1.sendEmail)(user === null || user === void 0 ? void 0 : user.email, "subscriptionPlan", subscription.subscription_plan);
                    const updatedUser = yield (0, userServices_1.updateUserInUsersTable)(userId, {
                        subscription_plan: subscription.subscription_plan,
                        is_user_plan_active: true,
                    });
                    if (!subscription) {
                        throw new erroHandler_1.AppError(index_1.MESSEGES.SUBSCRIPTION_CREATED_FAILED, 400);
                    }
                    return res.status(201).send({
                        isSuccess: true,
                        message: index_1.MESSEGES.SUBSCRIPTION_CREATED_SUCCESS,
                        updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: subscription }),
                    });
                }
                else if (req.body.type === "customer.subscription.deleted") {
                    const subscription = yield (0, subscriptionServices_1.getSubscriptionByConditions)("Subscriptions", {
                        user_id: user === null || user === void 0 ? void 0 : user.id,
                    });
                    if (!subscription) {
                        throw new erroHandler_1.AppError(index_1.MESSEGES.SUBSCRIPTION_NOT_EXIST, 404);
                    }
                    yield (0, subscriptionServices_1.updateSubscriptionStatus)("Subscriptions", user.id, {
                        status: false,
                    });
                    return res.status(200).send({
                        isSuccess: true,
                        message: index_1.MESSEGES.SUBSCRIPTION_DELETED_SUCCESS,
                    });
                }
                else {
                    console.log(`Unhandled subscription event type: ${req.body.type}`);
                    return res.status(400).send({
                        isSuccess: false,
                        message: `Unhandled subscription event type: ${req.body.type}`,
                    });
                }
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).send({ isSuccess: false, message });
            }
        });
    }
    createSubscription(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            try {
                this.validate(subscriptionValidation_1.createSubscriptionSchema, req.body);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.id;
                const user = req.user;
                const stripeUserData = yield (0, stripe_1.getStripeOrderDetails)((_b = req === null || req === void 0 ? void 0 : req.body) === null || _b === void 0 ? void 0 : _b.sessionId);
                if (!stripeUserData) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.SUBSCRIPTION_RETRIEVED_FAILED, 400);
                }
                function addDays(date, days) {
                    let result = new Date(date);
                    result.setDate(result.getDate() + days);
                    return result;
                }
                function formatDataAndTime(unixTimestamp) {
                    const date = new Date(unixTimestamp * 1000);
                    return date.toISOString();
                }
                function getDaysBetween(startDateStr, endDateStr) {
                    const startDate = new Date(startDateStr);
                    const endDate = new Date(endDateStr);
                    if (startDate > endDate) {
                        throw new Error("Start date must be before end date");
                    }
                    const timeDiff = endDate.getTime() - startDate.getTime();
                    const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
                    return Math.round(daysDiff);
                }
                let subscriptionObj = {
                    billingCycleStartDate: formatDataAndTime(stripeUserData.current_period_start),
                    billingCycleEndDate: formatDataAndTime(stripeUserData.current_period_end),
                    stripesubscriptionid: stripeUserData.id,
                    planId: stripeUserData.plan.id,
                    subscription_plan: (_e = (_d = (_c = stripeUserData === null || stripeUserData === void 0 ? void 0 : stripeUserData.items) === null || _c === void 0 ? void 0 : _c.data[0]) === null || _d === void 0 ? void 0 : _d.price) === null || _e === void 0 ? void 0 : _e.lookup_key,
                    is_user_plan_active: true,
                    price: (_h = (_g = (_f = stripeUserData === null || stripeUserData === void 0 ? void 0 : stripeUserData.items) === null || _f === void 0 ? void 0 : _f.data[0]) === null || _g === void 0 ? void 0 : _g.price) === null || _h === void 0 ? void 0 : _h.id,
                    user_id: userId,
                    has_used_free_plan: true,
                    has_extended: true,
                };
                const existingSubscription = yield (0, subscriptionServices_1.getSubscriptionByConditions)("Subscriptions", {
                    stripesubscriptionid: stripeUserData === null || stripeUserData === void 0 ? void 0 : stripeUserData.id,
                });
                if (!existingSubscription && (stripeUserData === null || stripeUserData === void 0 ? void 0 : stripeUserData.status) === "active") {
                    const newSubscription = yield (0, subscriptionServices_1.createSubscription)("Subscriptions", Object.assign(Object.assign({}, subscriptionObj), { status: true }));
                    yield (0, email_1.sendEmail)(user === null || user === void 0 ? void 0 : user.email, "subscriptionPlan", subscriptionObj.subscription_plan);
                    const updatedUser = yield (0, userServices_1.updateUserInUsersTable)(userId, {
                        subscription_plan: subscriptionObj.subscription_plan,
                        is_user_plan_active: true,
                    });
                    return res.status(201).send({
                        isSuccess: true,
                        message: index_1.MESSEGES.PAYMENT_DATA_CREATED,
                        updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: newSubscription }),
                    });
                }
                else if ((stripeUserData === null || stripeUserData === void 0 ? void 0 : stripeUserData.status) === "active") {
                    const remainingDays = existingSubscription
                        ? getDaysBetween(existingSubscription.billingCycleStartDate, existingSubscription.billingCycleEndDate)
                        : 0;
                    const newBillingEndDate = addDays(new Date(subscriptionObj.billingCycleEndDate), remainingDays);
                    const updatedSubscription = yield (0, subscriptionServices_1.updateSubscriptionStatus)("Subscriptions", userId, Object.assign(Object.assign({}, subscriptionObj), { billingCycleEndDate: newBillingEndDate.toISOString(), status: true }));
                    const updatedUser = yield (0, userServices_1.updateUserInUsersTable)(userId, {
                        subscription_plan: subscriptionObj.subscription_plan,
                        is_user_plan_active: true,
                    });
                    return res.status(201).send({
                        isSuccess: true,
                        message: index_1.MESSEGES.PAYMENT_DATA_UPDATED,
                        updatedUser: Object.assign(Object.assign({}, updatedUser), { subscription: updatedSubscription }),
                    });
                }
            }
            catch (error) {
                console.log("Error in subscriptions handler:", error);
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).send({ isSuccess: false, message });
            }
        });
    }
}
exports.default = SubscriptionController;
