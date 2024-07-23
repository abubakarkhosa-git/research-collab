import cron from 'node-cron';
import { supabase } from '../config/db.ts';
import { sendEmail } from './email.js';


interface User {
    id: string;
    email: string;
    subscription_plan: string;
    subscription_end: string;
}

async function sendDailyTips(): Promise<void> {
    try {
        const { data: users, error }: { data: User[] | null, error: Error | null } = await supabase
            .from('users')
            .select('email')
            .eq('subscription_plan', 'free');

        if (error) {
            console.error('Error fetching users:', error);
            return;
        }

        if (!users) {
            console.warn('No users found with free subscription plan.');
            return;
        }

        await Promise.all(users.map(async (user) => {
            try {
                await sendEmail(user.email, 'dailyTip');
            } catch (err: unknown) {
                console.error(`Error sending daily tips to ${user.email}:`, err);
            }
        }));
    } catch (err: unknown) {
        console.error('Error in sendDailyTips function:', err);
    }
}

async function checkTrials(): Promise<void> {
    try {
        const { data: users, error }: { data: User[], error: Error | null } = await supabase
            .from('users')
            .select('*')
            .eq('subscription_plan', 'free');

        if (error) {
            console.error('Error fetching users:', error);
            return;
        }

        const currentDate: Date = new Date();

        const userPromises = users.map(async user => {
            try {
                const trialEndDate: Date = new Date(user.subscription_end);
                const timeDiff: number = Math.ceil((trialEndDate.getTime() - currentDate.getTime()) / (1000 * 3600 * 24));

                if (timeDiff === 7 || timeDiff === 3 || timeDiff === 1) {
                    await sendEmail(user.email, 'trialExpirationReminder', timeDiff);
                }

                if (timeDiff <= 0) {
                    await supabase
                        .from('users')
                        .update({ subscription_plan: 'expired' })
                        .eq('id', user.id);

                    await sendEmail(user.email, 'trialExpired');
                }
            } catch (err: unknown) {
                console.error(`Error processing user ${user.email}:`, err);
            }
        });

        await Promise.all(userPromises);
    } catch (err: unknown) {
        console.error('Error in checkTrials function:', err);
    }
}


export const subscribeCronJob = () => {

cron.schedule('0 0 * * *', () => {
    sendDailyTips();
    checkTrials();
}, {
    scheduled: true,
    timezone: 'America/New_York'
});
}


