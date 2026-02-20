// localStorage utilities for hydration settings

export interface HydrationSettings {
  startTime: string; // 24-hour format HH:MM
  remindersEnabled: boolean;
  notificationsEnabled: boolean;
  lastReminderTime: string | null;
}

const STORAGE_KEY = 'hydration_settings';

export const defaultSettings: HydrationSettings = {
  startTime: '07:00',
  remindersEnabled: true,
  notificationsEnabled: true,
  lastReminderTime: null,
};

export function getSettings(): HydrationSettings {
  if (typeof window === 'undefined') return defaultSettings;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultSettings, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
  
  return defaultSettings;
}

export function saveSettings(settings: HydrationSettings): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

export function updateSettings(updates: Partial<HydrationSettings>): HydrationSettings {
  const current = getSettings();
  const updated = { ...current, ...updates };
  saveSettings(updated);
  return updated;
}
