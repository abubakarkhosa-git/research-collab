import express from "express";
import SubscriptionController from "../controllers/subscription/subscriptionController";

const router = express.Router();

router.post('/getStripeCustomerId', (req:any, res:any) => {

    return res.send("Test")
})



export default router;