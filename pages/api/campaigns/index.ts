import type { NextApiRequest, NextApiResponse } from 'next';
import { getDatabase, saveDatabase, resultToObjects } from '@/lib/db';
import type { Campaign, CampaignInput } from '@/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = await getDatabase();

  if (req.method === 'GET') {
    try {
      const result = db.exec('SELECT * FROM campaigns ORDER BY created_at DESC');
      const campaigns = resultToObjects(result);
      res.status(200).json(campaigns);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
  } else if (req.method === 'POST') {
    try {
      const { name, budget, start_date, end_date, status }: CampaignInput = req.body;

      // Validation
      if (!name || !budget || !start_date || !end_date || !status) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      if (isNaN(Number(budget)) || Number(budget) <= 0) {
        return res.status(400).json({ error: 'Budget must be a positive number' });
      }

      if (new Date(start_date) >= new Date(end_date)) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      const validStatuses = ['active', 'upcoming', 'paused', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      db.run(`
        INSERT INTO campaigns (name, budget, spent, start_date, end_date, status)
        VALUES (?, ?, 0, ?, ?, ?)
      `, [name, budget, start_date, end_date, status]);

      saveDatabase();

      // Get the last inserted campaign
      const result = db.exec('SELECT * FROM campaigns ORDER BY id DESC LIMIT 1');
      const newCampaign = resultToObjects(result)[0];
      
      res.status(201).json(newCampaign);
    } catch (error) {
      console.error('Error creating campaign:', error);
      res.status(500).json({ error: 'Failed to create campaign' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
