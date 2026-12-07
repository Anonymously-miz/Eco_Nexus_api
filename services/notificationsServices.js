import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { findUserById } from './userService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, '..', 'data', 'notifications.json');

async function readNotifications() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    if (!data.trim()) return [];
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function saveNotifications(notifications) {
  await fs.writeFile(DATA_FILE, JSON.stringify(notifications, null, 2));
}

export async function createNotification(data) {
  const notifications = await readNotifications();

  const user = await findUserById(data.userId);
  if (!user) {
    throw new Error('User not found');
  }

  const newNotification = {
    id: Date.now().toString(),
    userId: data.userId,
    title: data.title,
    message: data.message,
    type: data.type,
    relatedId: data.relatedId || null,
    isRead: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  notifications.push(newNotification);
  await saveNotifications(notifications);
  return newNotification;
}

export async function findAllNotifications(filters = {}) {
  const notifications = await readNotifications();
  let result = notifications;

  if (filters.userId) {
    result = result.filter(n => n.userId === filters.userId);
  }
  if (filters.type) {
    result = result.filter(n => n.type === filters.type);
  }
  if (filters.isRead !== undefined) {
    result = result.filter(n => n.isRead === filters.isRead);
  }
  return result;
}

export async function findNotificationById(id) {
  const notifications = await readNotifications();
  return notifications.find(n => n.id === id);
}

export async function markAsRead(id) {
  const notifications = await readNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index === -1) return null;

  notifications[index].isRead = true;
  notifications[index].updatedAt = new Date().toISOString();
  await saveNotifications(notifications);
  return notifications[index];
}

export async function markAllAsRead(userId) {
  const notifications = await readNotifications();
  let updatedCount = 0;

  for (let i = 0; i < notifications.length; i++) {
    if (notifications[i].userId === userId && !notifications[i].isRead) {
      notifications[i].isRead = true;
      notifications[i].updatedAt = new Date().toISOString();
      updatedCount++;
    }
  }

  await saveNotifications(notifications);
  return updatedCount;
}