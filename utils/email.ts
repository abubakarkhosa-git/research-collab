import { MailerSend, EmailParams, Sender, Recipient } from 'mailersend';
import { MESSEGES } from '../constants/index';
import { generateEmailVerificationTemplate, generateForgotEmailTemplate, generateTeamEmailTemplate } from './templates/email';
import { AppError, handleError } from '../utils/erroHandler';
import { log } from 'console';

const mailerSend = new MailerSend({
    apiKey: 'mlsn.e274149d2abf31d0013a94de0f0e5d1cef2b28396b44cff962d5157a5b31cd8b',
});

const templates: Record<string, (token: string) => string> = {
    accountVerification: generateEmailVerificationTemplate,
    accountForgotPassword: generateForgotEmailTemplate,
    accountTeamEmailVerification: generateTeamEmailTemplate,
};

const subjects: Record<string, string> = {
    accountVerification: MESSEGES.VERIFICATION_EMAIL_SUBJECT,
    accountForgotPassword: MESSEGES.VERIFICATION_FORGOT_SUBJECT,
    accountTeamEmailVerification: MESSEGES.VERIFICATION_TEAM_SUBJECT,
};

type TemplateName = 'accountVerification' | 'accountForgotPassword' | 'accountTeamEmailVerification';

export const sendVerificationEmail = async (
    email: string,
    resetToken: string = 'reset key...',
    templateName: TemplateName,
    next: (error: any) => void
): Promise<any> => {
    try {
        const func = templates[templateName];
        const subject = subjects[templateName];
        const sentFrom = new Sender('devteam001@researchcollab.ai', 'researchcollabb');
        const recipients = [new Recipient(email)];

        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setReplyTo(sentFrom)
            .setSubject(subject)
            .setHtml(func(resetToken));

     const res = await mailerSend.email.send(emailParams);
        console.log('Email sent successfully:', res);
        return res;
       
    }  catch (err) {
        console.error('Error sending email:', err);
        if (err.response) {
           
            console.error('MailerSend response:', err.response.data);
        }
        const { statusCode, message } = handleError(err);
        if (statusCode === 403) {
            console.error('Authorization error. Please check your API key and permissions.');
        }
        throw new AppError(message, statusCode);
    }
};
