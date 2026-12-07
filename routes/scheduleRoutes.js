import Router from 'express';
import { validateSchedule } from '../utils/validators.js';
import { createSchedule, findAllSchedules, findScheduleById, deactivateSchedule } from '../services/scheduleServices.js';
import { authMiddleware, requireRole } from '../utils/auth.js';

const router = Router();

//create a new schedule
router.post('/', authMiddleware, requireRole('administrator'), async(req, res) =>{
    const scheduleValidation = validateSchedule(req.body);

    if (!scheduleValidation) return {success: false, message: scheduleValidation.message};
    try{
        const schedule = await createSchedule(req.body);
        return res.status(201).json({success: true, message: "Schedule created", schedule: schedule}); 
    } catch (err) {
        console.error(err.message)
        return res.status(400).json({success: false, message: err.message});
    }

});

// get schedules by filters
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};
    if (req.query.area) filters.area = req.query.area;
    if (req.query.dayOfWeek) filters.dayOfWeek = req.query.dayOfWeek;
    if (req.query.collectorId) filters.collectorId = req.query.collectorId;

    if (req.query.isActive === 'true') filters.isActive = true;
    if (req.query.isActive === 'false') filters.isActive = false;

    // Collector can only see their own schedules
    if (req.user.role === 'collector') {
      filters.collectorId = req.user.id;
    }

    // Pass search + pagination to service
    if (req.query.search) filters.search = req.query.search;
    if (req.query.page) filters.page = req.query.page;
    if (req.query.limit) filters.limit = req.query.limit;


    const schedules = await findAllSchedules(filters);
    return res.status(200).json({
      success: true,
      count: schedules.data.length,
      total: schedules.total,
      currentPage: schedules.currentPage,
      totalPages: schedules.totalPages,
      schedules: schedules.data
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch schedules' });
  }
});

//get a particular schedule
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const schedule = await findScheduleById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    // Collector can only view their own schedule
    if (req.user.role === 'collector' && schedule.collectorId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only view your own schedules' });
    }

    return res.status(200).json({ success: true, schedule });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch schedule' });
  }
});

// update the schedule status
router.patch('/:id/deactivate', authMiddleware, requireRole('administrator'), async (req, res) => {
  try {
    const updated = await deactivateSchedule(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }
    return res.status(200).json({ success: true, message: 'Schedule deactivated', schedule: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to deactivate schedule' });
  }
});

export default router;

