import { Worker } from 'bullmq';
import { redis } from '../../config/redis.js';
import { notificationRepo } from '../../modules/notifications/notification.repo.js';
import { Reminder } from '../../modules/reminders/reminder.model.js';

let worker = null;

export function startReminderWorker() {
  if (redis.status !== 'ready' || worker) return worker;

  worker = new Worker(
    'lifos-reminders',
    async (job) => {
      const { reminderId, userId, title } = job.data;
      await notificationRepo.create({
        userId,
        title: 'Reminder',
        body: title,
        type: 'reminder',
        link: '/tasks',
      });
      await Reminder.findByIdAndUpdate(reminderId, { status: 'sent' });
    },
    { connection: redis }
  );

  worker.on('error', (err) => {
    console.warn(`⚠️ Reminder worker error: ${err.message}`);
  });

  return worker;
}

export async function stopReminderWorker() {
  if (worker) {
    await worker.close();
    worker = null;
  }
}
