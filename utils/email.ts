import { MailerSend, EmailParams, Sender, Recipient } from 'mailersend';
import { MESSEGES } from '../constants/index';
import { generateEmailVerificationTemplate, generateForgotEmailTemplate, generateTeamEmailTemplate } from './templates/email';
import { AppError, handleError } from '../utils/erroHandler';

const mailerSend = new MailerSend({
    apiKey: 'mlsn.bb1d7487a1f0d964d7673a8b2937797c960ba6db9a075240515860d8b82ed135',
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
        const sentFrom = new Sender('devteam001@researchcollab.ai', 'research_collab');
        const recipients = [new Recipient(email)];

        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setReplyTo(sentFrom)
            .setSubject(subject)
            .setHtml(func(resetToken));

       await mailerSend.email.send(emailParams);
       
    } catch (err) {
        console.error(JSON.stringify(err), 'err');
        const { statusCode, message } = handleError(err);
        next(new AppError(message, statusCode));
    }
};
