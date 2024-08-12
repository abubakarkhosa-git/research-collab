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
exports.sendEmail = exports.sendVerificationEmail = void 0;
const axios_1 = __importDefault(require("axios"));
const erroHandler_1 = require("../utils/erroHandler");
const index_1 = require("../constants/index");
const email_1 = require("./templates/email");
const config_1 = require("../config");
const apiKey = config_1.config.email.apiKey;
const userKey = config_1.config.email.userKey;
const apiUrl = config_1.config.email.apiUrl;
const templates = {
    accountVerification: email_1.generateEmailVerificationTemplate,
    accountForgotPassword: email_1.generateForgotEmailTemplate,
    accountTeamEmailVerification: email_1.generateTeamEmailTemplate,
    dailyTip: email_1.generateDailyTipsTemplate,
    trialExpirationReminder: email_1.generateTrialExpirationReminderTemplate,
    trialExpired: email_1.generateTrialExpiredTemplate,
    subscriptionPlan: email_1.generateSubscriptionPlanTemplate,
};
const subjects = {
    accountVerification: index_1.MESSEGES.VERIFICATION_EMAIL_SUBJECT,
    accountForgotPassword: index_1.MESSEGES.VERIFICATION_FORGOT_SUBJECT,
    accountTeamEmailVerification: index_1.MESSEGES.VERIFICATION_TEAM_SUBJECT,
    dailyTip: index_1.MESSEGES.DAILY_TIPS_SUBJECT,
    trialExpirationReminder: index_1.MESSEGES.TRIAL_EXPIRATION_REMAINDER_SUBJECT,
    trialExpired: index_1.MESSEGES.TRIAL_EXPIRED_SUBJECT,
    subscriptionPlan: index_1.MESSEGES.SUBSCRIPTION_PLAN,
};
const sendVerificationEmail = (email_2, ...args_1) => __awaiter(void 0, [email_2, ...args_1], void 0, function* (email, resetToken = "reset key...", templateName, next) {
    try {
        const func = templates[templateName];
        const subject = subjects[templateName];
        const html = func(resetToken, email);
        const response = yield axios_1.default.post(apiUrl, {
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
        const { statusCode, message } = (0, erroHandler_1.handleError)(err);
        if (statusCode === 403) {
            console.error("Authorization error. Please check your API key and permissions.");
        }
        throw new erroHandler_1.AppError(message, statusCode);
    }
});
exports.sendVerificationEmail = sendVerificationEmail;
const sendEmail = (email, templateName, timeDiff, plan) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const func = templates[templateName];
        const subject = subjects[templateName];
        const html = func(timeDiff !== undefined ? timeDiff.toString() : "", email, plan !== undefined ? plan.toString() : "");
        const response = yield axios_1.default.post(apiUrl, {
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
        const { statusCode, message } = (0, erroHandler_1.handleError)(err);
        if (statusCode === 403) {
            console.error("Authorization error. Please check your API key and permissions.");
        }
        throw new erroHandler_1.AppError(message, statusCode);
    }
});
exports.sendEmail = sendEmail;
