import Router from 'express';
import { findAllUsers, findUserById } from '../services/userServices.js';
import { authMiddleware } from '../utils/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { role } = req.query;
    const users = await getAllUsers(role);

    const safeUsers = users.map(u => {
      const { passwordHash, ...rest } = u;
      return rest;
    });

    res.status(200).json({ success: true, data: safeUsers });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await findUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { passwordHash, ...safeUser } = user;
    res.status(200).json({ success: true, data: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Something went wrong' });
    // console.error(err)
  }
});

export default router;