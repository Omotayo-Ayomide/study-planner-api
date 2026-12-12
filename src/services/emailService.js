
import { Resend } from 'resend';

export const sendDeadlineReminder = async (user, deadline) => {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        throw new Error('Resend API key is missing.');
    }

    // Initialise Resend only when sending an email
    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
        to: user.email,
        subject: `Study Planner Reminder: ${deadline.title}`,
        html: `
            <h2>Upcoming Deadline Reminder</h2>
            <p>Hello ${user.name},</p>
            <p>This is a reminder about your upcoming academic deadline.</p>
            <h3>${deadline.title}</h3>
            <p><strong>Due date:</strong> ${deadline.due_date}</p>
            <p>${deadline.description || 'No additional description provided.'}</p>
            <p>Make sure you plan your study time accordingly!</p>
            <p>Regards,<br>Study Planner API</p>
        `
    });

    if (error) {
        throw new Error(error.message);
    }

    console.log(`Deadline reminder email sent to ${user.email}`);

    return data;
};
