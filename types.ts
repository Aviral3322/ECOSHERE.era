
export enum UserRole {
  WARRIOR = 'WARRIOR',
  NGO = 'NGO'
}

export interface HealthData {
  height: string;
  weight: string;
  status: string;
  lastUpdated: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  bio: string;
  avatarUrl: string;
  role: UserRole;
  coins: number;
  protections: number;
  joinedGroups: string[];
  locationZone: string; // Simulated Geohash
  carbonSaved: number; // kg
  verificationStatus?: 'pending' | 'verified' | 'none';
  healthData?: HealthData;
}

export interface AiAnalysis {
  urgency: number; // 1-5
  sentiment: 'positive' | 'neutral' | 'negative';
  tags: string[];
  advice: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
  likes: string[]; // Array of user IDs
  comments: Comment[];
  aiAnalysis?: AiAnalysis;
  zone: string;
}

export interface Alert {
  id: string;
  ngoName: string;
  ngoId?: string; // ID of the creator
  title: string;
  description: string;
  imageUrl: string;
  requiredCoins: number; // Total views needed
  protectedCount: number; // Current views
  type: 'Pollution' | 'Wildlife' | 'Climate' | 'Deforestation' | 'Other';
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: number;
  isEmergency: boolean;
}

export interface Group {
  id: string;
  name: string;
  memberCount: number;
  zone: string;
  description: string;
  imageUrl: string;
  isJoined?: boolean; // Client-side flag
}
