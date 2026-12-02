import { env } from '../config/env.js';

/**
 * Send transactional email (uses console logging in development when SMTP is not configured).
 * @param {{ to: string, subject: string, text: string }} params
 */
export async function sendEmail({ to, subject, text }) {
  if (env.NODE_ENV !== 'production') {
    console.log('\n📧 [DEV MAILER]');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${text}\n`);
    return { delivered: true, mode: 'console' };
  }

  // Production SMTP/Resend transport will be plugged in here during Phase 9
  console.warn(`⚠️ Email transport not configured for production. Skipped email to ${to}`);
  return { delivered: false, mode: 'unconfigured' };
}
