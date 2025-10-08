import type { NextApiRequest, NextApiResponse } from 'next';
import { getDatabase, saveDatabase, resultToObjects } from '@/lib/db';
import type { Campaign, CampaignInput } from '@/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({ error: 'Invalid campaign ID' });
  }

  const campaignId = Number(id);
  const db = await getDatabase();

  if (req.method === 'GET') {
    try {
      const result = db.exec('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
      const campaigns = resultToObjects(result);
      
      if (campaigns.length === 0) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      res.status(200).json(campaigns[0]);
    } catch (error) {
      console.error('Error fetching campaign:', error);
      res.status(500).json({ error: 'Failed to fetch campaign' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { name, budget, start_date, end_date, status, spent }: Partial<CampaignInput> & { spent?: number } = req.body;

      // Check if campaign exists
      const existingResult = db.exec('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
      const existingCampaigns = resultToObjects(existingResult);
      
      if (existingCampaigns.length === 0) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      // Validation
      if (budget !== undefined && (isNaN(Number(budget)) || Number(budget) <= 0)) {
        return res.status(400).json({ error: 'Budget must be a positive number' });
      }

      if (start_date && end_date && new Date(start_date) >= new Date(end_date)) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      if (status) {
        const validStatuses = ['active', 'upcoming', 'paused', 'completed'];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({ error: 'Invalid status' });
        }
      }

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      if (name !== undefined) {
        updates.push('name = ?');
        values.push(name);
      }
      if (budget !== undefined) {
        updates.push('budget = ?');
        values.push(budget);
      }
      if (spent !== undefined) {
        updates.push('spent = ?');
        values.push(spent);
      }
      if (start_date !== undefined) {
        updates.push('start_date = ?');
        values.push(start_date);
      }
      if (end_date !== undefined) {
        updates.push('end_date = ?');
        values.push(end_date);
      }
      if (status !== undefined) {
        updates.push('status = ?');
        values.push(status);
      }

      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(campaignId);

      if (updates.length > 1) { // More than just updated_at
        const query = `UPDATE campaigns SET ${updates.join(', ')} WHERE id = ?`;
        db.run(query, values);
        saveDatabase();
      }

      const result = db.exec('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
      const updatedCampaign = resultToObjects(result)[0];
      
      res.status(200).json(updatedCampaign);
    } catch (error) {
      console.error('Error updating campaign:', error);
      res.status(500).json({ error: 'Failed to update campaign' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const result = db.exec('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
      const campaigns = resultToObjects(result);
      
      if (campaigns.length === 0) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      db.run('DELETE FROM campaigns WHERE id = ?', [campaignId]);
      saveDatabase();
      
      res.status(200).json({ message: 'Campaign deleted successfully', campaign: campaigns[0] });
    } catch (error) {
      console.error('Error deleting campaign:', error);
      res.status(500).json({ error: 'Failed to delete campaign' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
