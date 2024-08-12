"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const subscriptionController_1 = __importDefault(require("../controllers/subscription/subscriptionController"));
const auth_1 = require("../middleware/auth");
const stripeController = new subscriptionController_1.default();
const router = express_1.default.Router();
router.post('/create-checkout-session', auth_1.isAuthorized, (req, res, next) => stripeController.createCheckoutSession(req, res, next));
router.post('/create-portal-session', auth_1.isAuthorized, (req, res, next) => stripeController.createPortalSession(req, res, next));
router.post('/webhook/subscription', auth_1.isAuthorized, (req, res, next) => stripeController.subscriptions(req, res, next));
router.post('/create-subscription', auth_1.isAuthorized, (req, res, next) => stripeController.createSubscription(req, res, next));
// router.post('/stripe-customer-details-update',isAuthorized,(req, res ,next) => stripeController.stripeCustomerDetailsUpdate(req, res ,next))
exports.default = router;
