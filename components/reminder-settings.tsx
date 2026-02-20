'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getSettings, updateSettings, HydrationSettings } from '@/lib/storage';

interface ReminderSettingsProps {
  onSettingsChange?: (settings: HydrationSettings) => void;
}

export function ReminderSettings({ onSettingsChange }: ReminderSettingsProps) {
  const [settings, setSettings] = useState<HydrationSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!settings) return;
    const newSettings = { ...settings, startTime: e.target.value };
    setSettings(newSettings);
  };

  const handleRemindersToggle = (checked: boolean) => {
    if (!settings) return;
    const newSettings = { ...settings, remindersEnabled: checked };
    setSettings(newSettings);
  };

  const handleNotificationsToggle = (checked: boolean) => {
    if (!settings) return;
    const newSettings = { ...settings, notificationsEnabled: checked };
    setSettings(newSettings);
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    
    // Simulate save delay for UX
    await new Promise(resolve => setTimeout(resolve, 300));
    
    updateSettings(settings);
    onSettingsChange?.(settings);
    setIsSaving(false);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings?')) {
      const defaultSettings = {
        startTime: '07:00',
        remindersEnabled: true,
        notificationsEnabled: true,
        lastReminderTime: null,
      };
      setSettings(defaultSettings);
      updateSettings(defaultSettings);
      onSettingsChange?.(defaultSettings);
    }
  };

  if (!settings) return null;

  return (
    <Card className="w-full border-blue-200 dark:border-blue-900">
      <CardHeader>
        <CardTitle className="text-blue-900 dark:text-blue-100">Reminder Settings</CardTitle>
        <CardDescription>Configure your hydration reminders</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="start-time" className="text-base font-semibold">
            Start Time
          </Label>
          <Input
            id="start-time"
            type="time"
            value={settings.startTime}
            onChange={handleStartTimeChange}
            className="w-full max-w-xs border-blue-200 dark:border-blue-800"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Reminders will occur every 2 hours from this time
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="reminders-enabled" className="text-base font-semibold cursor-pointer">
                Enable Reminders
              </Label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Turn reminders on or off
              </p>
            </div>
            <Switch
              id="reminders-enabled"
              checked={settings.remindersEnabled}
              onCheckedChange={handleRemindersToggle}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notifications-enabled" className="text-base font-semibold cursor-pointer">
                Browser Notifications
              </Label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Show notifications even when tab is in background
              </p>
            </div>
            <Switch
              id="notifications-enabled"
              checked={settings.notificationsEnabled}
              onCheckedChange={handleNotificationsToggle}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            className="border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-950"
          >
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
