import { AppUsage, SafetyAlert, GeoLocation } from './types';

export const PARENT_PIN = "1234";

export const MOCK_LOCATION: GeoLocation = {
  lat: 37.7749,
  lng: -122.4194,
  address: "123 Maple Street, Springfield",
  timestamp: new Date().toISOString(),
};

export const INITIAL_APPS: AppUsage[] = [
  {
    id: '1',
    name: 'Minecraft',
    icon: 'https://picsum.photos/id/10/64/64',
    category: 'game',
    dailyLimitMinutes: 60,
    usedMinutes: 45,
    isBlocked: false,
  },
  {
    id: '2',
    name: 'YouTube Kids',
    icon: 'https://picsum.photos/id/20/64/64',
    category: 'social',
    dailyLimitMinutes: 45,
    usedMinutes: 50, // Over limit
    isBlocked: false,
  },
  {
    id: '3',
    name: 'Chrome',
    icon: 'https://picsum.photos/id/30/64/64',
    category: 'browser',
    dailyLimitMinutes: 120,
    usedMinutes: 15,
    isBlocked: false,
  },
  {
    id: '4',
    name: 'Math Solver',
    icon: 'https://picsum.photos/id/40/64/64',
    category: 'education',
    dailyLimitMinutes: 999, // unlimited
    usedMinutes: 30,
    isBlocked: false,
  },
];

export const MOCK_ALERTS: SafetyAlert[] = [
  {
    id: 'a1',
    type: 'geofence',
    message: 'Child left the "School" zone at 2:15 PM.',
    severity: 'medium',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    read: false,
  },
  {
    id: 'a2',
    type: 'content',
    message: 'Suspicious keyword detected in SMS.',
    severity: 'high',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    read: true,
  }
];