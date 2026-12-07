import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const usersPath = path.join(__dirname, '../data/user.json');
const collectionsPath = path.join(__dirname, '../data/collection.json');
const schedulesPath = path.join(__dirname, '../data/schedule.json');
const complaintsPath = path.join(__dirname, '../data/complaint.json');
const notificationsPath = path.join(__dirname, '../data/notifications.json');

async function readJson(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

export async function getAdminDashboard(adminId) {
  const users = await readJson(usersPath);
  const collections = await readJson(collectionsPath);
  const schedules = await readJson(schedulesPath);
  const complaints = await readJson(complaintsPath);
  const notifications = await readJson(notificationsPath);

  const myUnread = notifications.filter(n => n.userId === adminId && n.isRead === false).length;

  return {
    users: {
      total: users.length,
      administrators: users.filter(u => u.role === 'administrator').length,
      collectors: users.filter(u => u.role === 'collector').length,
      residents: users.filter(u => u.role === 'resident').length
    },
    collections: {
      total: collections.length,
      pending: collections.filter(c => c.status === 'pending').length,
      assigned: collections.filter(c => c.status === 'assigned').length,
      in_progress: collections.filter(c => c.status === 'in_progress').length,
      completed: collections.filter(c => c.status === 'completed').length
    },
    complaints: {
      total: complaints.length,
      open: complaints.filter(c => c.status === 'open').length,
      in_progress: complaints.filter(c => c.status === 'in_progress').length,
      resolved: complaints.filter(c => c.status === 'resolved').length
    },
    schedules: {
      total: schedules.length,
      active: schedules.filter(s => s.isActive === true).length,
      inactive: schedules.filter(s => s.isActive === false).length
    },
    notifications: {
      unread: myUnread
    }
  };
}

export async function getCollectorDashboard(collectorId) {
  const schedules = await readJson(schedulesPath);
  const notifications = await readJson(notificationsPath);

  const mySchedules = schedules.filter(s => s.assignedCollectorId === collectorId);
  const myUnread = notifications.filter(n => n.userId === collectorId && n.isRead === false).length;

  return {
    mySchedules: {
      total: mySchedules.length,
      active: mySchedules.filter(s => s.isActive === true).length,
      inactive: mySchedules.filter(s => s.isActive === false).length
    },
    myUnreadNotifications: myUnread
  };
}

export async function getResidentDashboard(residentId) {
  const collections = await readJson(collectionsPath);
  const complaints = await readJson(complaintsPath);
  const notifications = await readJson(notificationsPath);

  const myCollections = collections.filter(c => c.residentId === residentId);
  const myComplaints = complaints.filter(c => c.residentId === residentId);
  const myUnread = notifications.filter(n => n.userId === residentId && n.isRead === false).length;

  return {
    myCollections: {
      total: myCollections.length,
      pending: myCollections.filter(c => c.status === 'pending').length,
      assigned: myCollections.filter(c => c.status === 'assigned').length,
      in_progress: myCollections.filter(c => c.status === 'in_progress').length,
      completed: myCollections.filter(c => c.status === 'completed').length
    },
    myComplaints: {
      total: myComplaints.length,
      open: myComplaints.filter(c => c.status === 'open').length,
      in_progress: myComplaints.filter(c => c.status === 'in_progress').length,
      resolved: myComplaints.filter(c => c.status === 'resolved').length
    },
    myUnreadNotifications: myUnread
  };
}