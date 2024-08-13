var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import axios from "axios";
import { AppError, handleError } from "../utils/erroHandler.js";
import { MESSEGES } from "../constants/index.js";
import { generateEmailVerificationTemplate, generateForgotEmailTemplate, generateDailyTipsTemplate, generateTrialExpirationReminderTemplate, generateTrialExpiredTemplate, generateTeamEmailTemplate, generateSubscriptionPlanTemplate, } from "./templates/email.js";
import { config } from "../config/index.js";
const apiKey = config.email.apiKey;
const userKey = config.email.userKey;
const apiUrl = config.email.apiUrl;
const templates = {
    accountVerification: generateEmailVerificationTemplate,
    accountForgotPassword: generateForgotEmailTemplate,
    accountTeamEmailVerification: generateTeamEmailTemplate,
    dailyTip: generateDailyTipsTemplate,
    trialExpirationReminder: generateTrialExpirationReminderTemplate,
    trialExpired: generateTrialExpiredTemplate,
    subscriptionPlan: generateSubscriptionPlanTemplate,
};
const subjects = {
    accountVerification: MESSEGES.VERIFICATION_EMAIL_SUBJECT,
    accountForgotPassword: MESSEGES.VERIFICATION_FORGOT_SUBJECT,
    accountTeamEmailVerification: MESSEGES.VERIFICATION_TEAM_SUBJECT,
    dailyTip: MESSEGES.DAILY_TIPS_SUBJECT,
    trialExpirationReminder: MESSEGES.TRIAL_EXPIRATION_REMAINDER_SUBJECT,
    trialExpired: MESSEGES.TRIAL_EXPIRED_SUBJECT,
    subscriptionPlan: MESSEGES.SUBSCRIPTION_PLAN,
};
export const sendVerificationEmail = (email_1, ...args_1) => __awaiter(void 0, [email_1, ...args_1], void 0, function* (email, resetToken = "reset key...", templateName, next) {
    try {
        const func = templates[templateName];
        const subject = subjects[templateName];
        const html = func(resetToken, email);
        const response = yield axios.post(apiUrl, {
            UserKey: userKey,
            ToEmail: email,
            Subject: subject,
            SenderEmail: "service@researchcollab.ai",
            SenderName: "ResearchCollab",
            SubmittedContent: html,
        }, {
            headers: {
                ApiKey: apiKey,
                "Content-Type": "application/json",
            },
        });
        return response.data;
    }
    catch (err) {
        console.error("Error sending email:", err);
        if (err.response) {
            console.error("Enginemailer response:", err.response.data);
        }
        const { statusCode, message } = handleError(err);
        if (statusCode === 403) {
            console.error("Authorization error. Please check your API key and permissions.");
        }
        throw new AppError(message, statusCode);
    }
});
export const sendEmail = (email, templateName, timeDiff, plan) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const func = templates[templateName];
        const subject = subjects[templateName];
        const html = func(timeDiff !== undefined ? timeDiff.toString() : "", email, plan !== undefined ? plan.toString() : "");
        const response = yield axios.post(apiUrl, {
            UserKey: userKey,
            ToEmail: email,
            Subject: subject,
            SenderEmail: "service@researchcollab.ai",
            SenderName: "ResearchCollab",
            SubmittedContent: html,
        }, {
            headers: {
                ApiKey: apiKey,
                "Content-Type": "application/json",
            },
        });
        return response.data;
    }
    catch (err) {
        console.error("Error sending email:", err);
        if (err.response) {
            console.error("Enginemailer response:", err.response.data);
        }
        const { statusCode, message } = handleError(err);
        if (statusCode === 403) {
            console.error("Authorization error. Please check your API key and permissions.");
        }
        throw new AppError(message, statusCode);
    }
});
