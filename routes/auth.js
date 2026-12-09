import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Simple email shape check: something@something.something, no spaces
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign up a new user
router.post('/signup', async (req, res) => {
  // Take only these three fields; anything else in the body (like role) is ignored
  const { email, password, name } = req.body ?? {};

  if (email === undefined || email === null || password === undefined || password === null || name === undefined || name === null) {
    return res.status(400).json({ error: 'Email, password, and name are required' });
  }
  if (typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string') {
    return res.status(400).json({ error: 'Email, password, and name must be strings' });
  }

  // Match how the User model stores email (trimmed and lowercased)
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Email must be a valid email address' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  if (trimmedName.length < 1) {
    return res.status(400).json({ error: 'Name cannot be empty' });
  }

  try {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    // The User model's pre-save hook hashes the password
    const user = await User.create({
      email: normalizedEmail,
      password,
      name: trimmedName,
    });

    // Build the response by hand so the password hash is never sent
    res.status(201).json({
      id: user._id,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    // Two signups with the same email at the same moment can both pass the
    // findOne check; the unique index then rejects the second one
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors).map((e) => e.message).join(', ');
      return res.status(400).json({ error: message });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

export default router;
