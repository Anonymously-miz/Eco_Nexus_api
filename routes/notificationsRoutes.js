import Router from 'express';
import { validateNotification } from '../utils/validators.js';
import { createNotification, findAllNotifications, findNotificationById, markAsRead, markAllAsRead } from '../services/notificationsService.js';
import { authMiddleware, requireRole } from '../utils/auth.js';

const router = Router();

router.post('/', authMiddleware, requireRole('administrator'), async (req, res) => {
  const notificationValidation = validateNotification(req.body);
  if (!notificationValidation.valid) {
    return res.status(400).json({ success: false, message: validation.message });
  }

  try {
    const notification = await createNotification(req.body);
    return res.status(201).json({ success: true, message: 'Notification created', notification });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};
    filters.userId = req.user.id;

    if (req.query.type) filters.type = req.query.type;

    if (req.query.isRead === 'true') filters.isRead = true;
    if (req.query.isRead === 'false') filters.isRead = false;

    const notifications = await findAllNotifications(filters);
    return res.status(200).json({ success: true, count: notifications.length, notifications });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

router.patch('/read-all', authMiddleware, async (req, res) => {
  try {
    const count = await markAllAsRead(req.user.id);
    return res.status(200).json({ success: true, message: `Marked ${count} notifications as read`, count });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to mark notifications as read' });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};
    filters.userId = req.user.id;

    if (req.query.type) filters.type = req.query.type;
    if (req.query.isRead === 'true') filters.isRead = true;
    if (req.query.isRead === 'false') filters.isRead = false;

    // Day 9: Pass search + pagination to service — NEW
    if (req.query.search) filters.search = req.query.search;
    if (req.query.page) filters.page = req.query.page;
    if (req.query.limit) filters.limit = req.query.limit;

    const result = await findAllNotifications(filters);
    return res.status(200).json({
      success: true,
      count: result.data.length,
      total: result.total,
      currentPage: result.currentPage,
      totalPages: result.totalPages,
      notifications: result.data
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

router.patch('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notification = await findNotificationById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    if (notification.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only mark your own notifications as read' });
    }

    const updated = await markAsRead(req.params.id);
    return res.status(200).json({ success: true, message: 'Notification marked as read', notification: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to mark notification as read' });
  }
});

export default router;