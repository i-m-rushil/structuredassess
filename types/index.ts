export interface Campaign {
  id: number;
  name: string;
  budget: number;
  spent: number;
  start_date: string;
  end_date: string;
  status: 'active' | 'upcoming' | 'paused' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  password: string;
  created_at: string;
}

export interface CampaignInput {
  name: string;
  budget: number;
  start_date: string;
  end_date: string;
  status: 'active' | 'upcoming' | 'paused' | 'completed';
}

export interface AuthResponse {
  success: boolean;
  user?: Omit<User, 'password'>;
  error?: string;
}

