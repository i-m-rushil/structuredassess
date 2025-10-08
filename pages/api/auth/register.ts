import type { NextApiRequest, NextApiResponse } from 'next';
import { getDatabase, saveDatabase, resultToObjects } from '@/lib/db';
import bcrypt from 'bcryptjs';
import type { AuthResponse } from '@/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse<AuthResponse>) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const db = await getDatabase();

    // Check if user already exists
    const existingResult = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    const existingUsers = resultToObjects(existingResult);

    if (existingUsers.length > 0) {
      return res.status(409).json({ success: false, error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create user
    db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
    saveDatabase();

    const result = db.exec('SELECT id, email, created_at FROM users WHERE email = ?', [email]);
    const newUser = resultToObjects(result)[0];

    res.status(201).json({
      success: true,
      user: newUser as any
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
}
