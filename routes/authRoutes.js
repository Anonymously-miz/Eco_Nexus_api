import express from 'express';
import bcrypt from 'bcryptjs';
import { validateUser } from '../utils/validators.js';
import { createUser, findUserByEmail } from '../services/userServices.js';
import { createToken } from '../utils/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const result = validateUser(req.body);
    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }

    const newUser = await createUser(req.body);
    const { passwordHash, ...userWithoutPassword } = newUser;
    const token = createToken(newUser);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: userWithoutPassword
    });
  } catch (err) {
    if (err.message === 'Email already exists') {
      return res.status(400).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on the server' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid  password' });
    }

    const { passwordHash, ...userWithoutPassword } = user;
    const token = createToken(user);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on the server' });
  }
});

export default router;