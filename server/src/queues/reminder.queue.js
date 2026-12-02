import { Queue } from 'bullmq';
import { redis } from '../config/redis.js';

let reminderQueue = null;

export function getReminderQueue() {
  if (!reminderQueue && redis.status === 'ready') {
    reminderQueue = new Queue('lifos-reminders', { connection: redis });
  }
  return reminderQueue;
}

export async function scheduleReminderJob({ reminderId, userId, title, remindAt }) {
  const queue = getReminderQueue();
  if (!queue) return null;

  const delay = Math.max(0, new Date(remindAt).getTime() - Date.now());
  const job = await queue.add(
    'send-reminder',
    { reminderId: reminderId.toString(), userId: userId.toString(), title },
    { delay, removeOnComplete: true, removeOnFail: 100 }
  );
  return job.id;
}
