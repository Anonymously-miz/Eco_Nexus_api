import Router from 'express';
import { validateComplaint } from '../utils/validators.js';
import { createComplaint, findAllComplaints, findComplaintById, updateComplaintStatus } from '../services/complaintService.js';
import { authMiddleware, requireRole } from '../utils/auth.js';

const router = Router();

router.post('/', authMiddleware, requireRole('resident'), async (req, res) => {
  const complaintValidation = validateComplaint(req.body);
  if (!complaintValidation.valid) {
    return res.status(400).json({ success: false, message: validation.message });
  }

  try {
    const complaint = await createComplaint(req.body, req.user.id);
    return res.status(201).json({ success: true, message: 'Complaint created', complaint });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};
    if (req.query.area) filters.area = req.query.area;
    if (req.query.type) filters.type = req.query.type;
    if (req.query.status) filters.status = req.query.status;
    if (req.query.dayOfWeek) filters.dayOfWeek = req.query.dayOfWeek;
    if (req.query.assignedCollectorId) filters.assignedCollectorId = req.query.assignedCollectorId;
    if (req.query.residentId) filters.residentId = req.query.residentId;

    // Resident can only see their own complaints
    if (req.user.role === 'resident') {
      filters.residentId = req.user.id;
    }

    // Collector can only see complaints about them
    if (req.user.role === 'collector') {
      filters.assignedCollectorId = req.user.id;
    }
    //search routes
    if (req.query.search) filters.search = req.query.search;
    if (req.query.page) filters.page = req.query.page;
    if (req.query.limit) filters.limit = req.query.limit;


    const complaints = await findAllComplaints(filters);
    return res.status(200).json({
      success: true,
      count: complaints.data.length,
      total: complaints.total,
      currentPage: complaints.currentPage,
      totalPages: complaints.totalPages,
      complaints: complaints.data
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch complaints' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const complaint = await findComplaintById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    

    // Resident can only view their own complaint
    if (req.user.role === 'resident' && complaint.residentId !== req.user.id) return res.status(403).json({ success: false, message: 'You can only view your own complaints' });
    

    // Collector can only view complaints about them
    if (req.user.role === 'collector' && complaint.assignedCollectorId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only view complaints about you' });
    }

    return res.status(200).json({ success: true, complaint });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch complaint' });
  }
});

router.patch('/:id/status', authMiddleware, requireRole('administrator'), async (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required' });
  }

  try {
    const updated = await updateComplaintStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    return res.status(200).json({ success: true, message: 'Complaint status updated', complaint: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

export default router;