export type Role = 'parent' | 'child' | 'lock';

export interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
  timestamp: string;
}

export interface AppUsage {
  id: string;
  name: string;
  icon: string;
  category: 'game' | 'education' | 'social' | 'browser';
  dailyLimitMinutes: number;
  usedMinutes: number;
  isBlocked: boolean;
}

export interface SafetyAlert {
  id: string;
  type: 'sos' | 'geofence' | 'content' | 'app_violation';
  message: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

export interface DailyReport {
  screenTimeTotal: number; // minutes
  sentiment: 'positive' | 'neutral' | 'concerning';
  summary: string;
  recommendations: string[];
}