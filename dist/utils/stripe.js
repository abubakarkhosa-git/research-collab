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
exports.stirpeCustomerUpdate = exports.portalSession = exports.checkoutSession = exports.getStripeOrderDetails = exports.createStripeCustomer = void 0;
const stripe_1 = __importDefault(require("stripe"));
const config_1 = require("../config");
const stripeSecretKey = config_1.config.stripeSecretKey;
const stripe = new stripe_1.default(stripeSecretKey);
const createStripeCustomer = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const customer = yield stripe.customers.create({
        email,
    });
    return customer.id;
});
exports.createStripeCustomer = createStripeCustomer;
const getStripeOrderDetails = (sessionId) => __awaiter(void 0, void 0, void 0, function* () {
    const checkoutSession = yield stripe.checkout.sessions.retrieve(sessionId);
    const subscription = yield stripe.subscriptions.retrieve(checkoutSession === null || checkoutSession === void 0 ? void 0 : checkoutSession.subscription);
    return subscription;
});
exports.getStripeOrderDetails = getStripeOrderDetails;
const checkoutSession = (lookupKey_1, _a) => __awaiter(void 0, [lookupKey_1, _a], void 0, function* (lookupKey, { customer }) {
    var _b;
    const prices = yield stripe.prices.list({
        lookup_keys: [lookupKey],
        expand: ["data.product"],
    });
    const session = yield stripe.checkout.sessions.create({
        billing_address_collection: "auto",
        customer,
        line_items: [
            {
                price: (_b = prices.data[0]) === null || _b === void 0 ? void 0 : _b.id,
                quantity: 1,
            },
        ],
        mode: "subscription",
        success_url: ` ${config_1.config.frontEndUrl}subscription-plan/?success=true&session_id={CHECKOUT_SESSION_ID}`.trim(),
        cancel_url: `${config_1.config.frontEndUrl}subscription-plan/?canceled=true`.trim(),
    });
    return session.url;
});
exports.checkoutSession = checkoutSession;
const portalSession = (customer) => __awaiter(void 0, void 0, void 0, function* () {
    const portalSession = yield stripe.billingPortal.sessions.create({
        customer: customer,
        return_url: config_1.config.frontEndUrl,
    });
    return portalSession === null || portalSession === void 0 ? void 0 : portalSession.url;
});
exports.portalSession = portalSession;
const stirpeCustomerUpdate = (customerId_1, _a) => __awaiter(void 0, [customerId_1, _a], void 0, function* (customerId, { city, country, line1, line2, state, postal_code }) {
    const customer = yield stripe.customers.update(customerId, {
        address: {
            city,
            country,
            line1,
            line2,
            state,
            postal_code,
        },
    });
    return customer;
});
exports.stirpeCustomerUpdate = stirpeCustomerUpdate;
