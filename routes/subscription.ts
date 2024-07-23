import express from "express";
import SubscriptionController from "../controllers/subscription/subscriptionController";
import { supabase } from "../config/db";
import { createStripeCustomer } from "../utils/stripe";

const stripeController = new SubscriptionController(supabase);

const router = express.Router();

// stripeController.createCheckoutSession(req, res ,next)
router.post('/create-checkout-session',  (req, res ,next) => stripeController.createCheckoutSession(req, res ,next))
router.post('/create-portal-session', (req, res ,next) => stripeController.createPortalSession(req, res ,next))
router.post('/webhook/subscription', (req, res ,next) => stripeController.subscriptions(req, res ,next))
router.post('/stripe-customer-details-update',(req, res ,next) => stripeController.stripeCustomerDetailsUpdate(req, res ,next))
// router.post('/create-customer', async (req, res) => {
//     const { name, email } = req.body;
//     try {
//         const customer = await createStripeCustomer(name, email);
//         res.status(200).json(customer);
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Failed to create customer' });
//     }
// });

export default router;