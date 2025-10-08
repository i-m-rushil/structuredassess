import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.join(process.cwd(), 'campaigns.db');
let db: SqlJsDatabase | null = null;

// Initialize SQL.js database
export async function initDatabase(): Promise<SqlJsDatabase> {
  if (db) return db;

  const SQL = await initSqlJs();
  
  // Try to load existing database
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create campaigns table
  db.run(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      budget REAL NOT NULL,
      spent REAL DEFAULT 0,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('active', 'upcoming', 'paused', 'completed')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create users table for authentication
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create default admin user if not exists
  const userResult = db.exec('SELECT COUNT(*) as count FROM users WHERE email = ?', ['admin@test.com']);
  const userExists = userResult.length > 0 && userResult[0].values[0][0] > 0;
  
  if (!userExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run('INSERT INTO users (email, password) VALUES (?, ?)', ['admin@test.com', hashedPassword]);
    console.log('Default admin user created: admin@test.com / admin123');
    saveDatabase();
  }

  // Create some sample campaigns if table is empty
  const campaignResult = db.exec('SELECT COUNT(*) as count FROM campaigns');
  const campaignCount = campaignResult.length > 0 ? campaignResult[0].values[0][0] : 0;
  
  if (campaignCount === 0) {
    const today = new Date();
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + 30);
    
    const sampleCampaigns = [
      {
        name: 'Summer Sale 2024',
        budget: 50000,
        spent: 35000,
        start_date: '2024-06-01',
        end_date: '2024-08-31',
        status: 'active'
      },
      {
        name: 'Holiday Campaign',
        budget: 75000,
        spent: 0,
        start_date: futureDate.toISOString().split('T')[0],
        end_date: '2024-12-31',
        status: 'upcoming'
      },
      {
        name: 'Spring Promotion',
        budget: 30000,
        spent: 30000,
        start_date: '2024-03-01',
        end_date: '2024-05-31',
        status: 'completed'
      }
    ];

    for (const campaign of sampleCampaigns) {
      db.run(`
        INSERT INTO campaigns (name, budget, spent, start_date, end_date, status)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [campaign.name, campaign.budget, campaign.spent, campaign.start_date, campaign.end_date, campaign.status]);
    }
    
    console.log('Sample campaigns created');
    saveDatabase();
  }

  return db;
}

// Save database to disk
export function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Get database instance
export async function getDatabase(): Promise<SqlJsDatabase> {
  if (!db) {
    return await initDatabase();
  }
  return db;
}

// Helper function to convert SQL.js result to objects
export function resultToObjects(result: any[]): any[] {
  if (!result || result.length === 0) return [];
  
  const columns = result[0].columns;
  const values = result[0].values;
  
  return values.map((row: any[]) => {
    const obj: any = {};
    columns.forEach((col: string, index: number) => {
      obj[col] = row[index];
    });
    return obj;
  });
}

export default {
  getDatabase,
  initDatabase,
  saveDatabase,
  resultToObjects
};
