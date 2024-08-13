var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import cron from "node-cron";
import { sendEmail } from "./email.js";
import supabase from "../services/db/supabase.js";
import { io } from "../index.js";
import { AppError } from "./erroHandler.js";
import { checkSubscriptionTime } from "../services/user/userServices.js";
function sendDailyTips() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { data: users, error } = yield supabase
                .getClient()
                .from("users")
                .select("email")
                .eq("subscription_plan", "free");
            if (error) {
                console.error("Error fetching users:", error.message);
                return;
            }
            if (!users || users.length === 0) {
                console.warn("No users found with free subscription plan.");
                return;
            }
            for (const user of users) {
                try {
                    yield sendEmail(user.email, "dailyTip");
                    if (io) {
                        io.emit("subscriptionNotification", {
                            user: user === null || user === void 0 ? void 0 : user.email,
                            message: "Daily tip sent",
                        });
                    }
                    const { data, error } = yield supabase
                        .getClient()
                        .from("notification")
                        .insert([
                        {
                            owner_email: user.email,
                            notification_type: "subscription_notification",
                            message: "Daily tip sent",
                        },
                    ])
                        .select();
                    if (error) {
                        throw new AppError(error.message, 500);
                    }
                }
                catch (err) {
                    console.error(`Error sending daily tips to ${user.email}:`, err.message);
                }
            }
        }
        catch (err) {
            console.error("Error in sendDailyTips function:", err.message);
        }
    });
}
function checkTrials() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { data: users, error } = yield supabase
                .getClient()
                .from("users")
                .select("*")
                .eq("subscription_plan", "free");
            if (error) {
                console.error("Error fetching users:", error.message);
                return;
            }
            if (!users || users.length === 0) {
                console.warn("No users found with free subscription plan.");
                return;
            }
            const currentDate = new Date();
            for (const user of users) {
                try {
                    const userSubscriptionTime = yield checkSubscriptionTime(user === null || user === void 0 ? void 0 : user.id);
                    const trialEndDate = new Date(userSubscriptionTime === null || userSubscriptionTime === void 0 ? void 0 : userSubscriptionTime.billingCycleEndDate);
                    const timeDiff = Math.ceil((trialEndDate.getTime() - currentDate.getTime()) / (1000 * 3600 * 24));
                    if (timeDiff === 7 || timeDiff === 3 || timeDiff === 1) {
                        yield sendEmail(user.email, "trialExpirationReminder", timeDiff);
                        if (io) {
                            io.to(user.id).emit("subscriptionNotification", {
                                message: `Your trial is expiring in ${timeDiff} days.`,
                            });
                        }
                        const { data, error } = yield supabase
                            .getClient()
                            .from("notification")
                            .insert([
                            {
                                owner_email: user.email,
                                notification_type: "subscription_notification",
                                message: "Daily tip sent",
                            },
                        ])
                            .select();
                        if (error) {
                            throw new AppError("Error sending notification", 500);
                        }
                    }
                    if (timeDiff <= 0) {
                        yield supabase
                            .getClient()
                            .from("users")
                            .update({ subscription_plan: "expired" })
                            .eq("id", user.id);
                        yield sendEmail(user.email, "trialExpired");
                        if (io) {
                            io.to(user.id).emit("subscriptionNotification", {
                                message: "Your trial has expired. Please update your subscription.",
                            });
                        }
                    }
                }
                catch (err) {
                    console.error(`Error processing user ${user.email}:`, err.message);
                }
            }
        }
        catch (err) {
            console.error("Error in checkTrials function:", err.message);
        }
    });
}
// export const subscribeCronJob = () => {
//     const intervalInSeconds = 90;
//         const job = async () => {
//         console.log('Running job');
//       //  await sendDailyTips();
//         await checkTrials();
//     };
//     job();
//     setInterval(job, intervalInSeconds * 1000);
// }
// Uncomment to use node-cron scheduler instead of setInterval
export const subscribeCronJob = () => {
    cron.schedule("0 0 * * *", () => {
        // sendDailyTips();
        // checkTrials();
    }, {
        scheduled: true,
        timezone: "America/New_York",
    });
};
