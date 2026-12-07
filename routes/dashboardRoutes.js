import Router from 'express';
import { getAdminDashboard, getCollectorDashboard, getResidentDashboard } from '../services/dashboardService.js';
import { authMiddleware, requireRole } from '../utils/auth.js';

const router = Router();

router.get('/admin', authMiddleware, requireRole('administrator'), async (req, res) => {
  try {
    const dashboard = await getAdminDashboard(req.user.id);
    return res.status(200).json({ success: true, dashboard });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch admin dashboard' });
  }
});

router.get('/collector', authMiddleware, requireRole('collector'), async (req, res) => {
  try {
    const dashboard = await getCollectorDashboard(req.user.id);
    return res.status(200).json({ success: true, dashboard });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch collector dashboard' });
  }
});

router.get('/resident', authMiddleware, requireRole('resident'), async (req, res) => {
  try {
    const dashboard = await getResidentDashboard(req.user.id);
    return res.status(200).json({ success: true, dashboard });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch resident dashboard' });
  }
});

export default router;