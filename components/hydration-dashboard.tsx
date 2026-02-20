'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Droplet } from 'lucide-react';
import { getSettings, updateSettings } from '@/lib/storage';
import { generateReminders, getTimeUntilNextReminder } from '@/lib/reminder-service';
import { showBrowserNotification, isPageVisible, requestNotificationPermission } from '@/lib/notification';
import { useToast } from '@/hooks/use-toast';

export function HydrationDashboard() {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [reminders, setReminders] = useState<any[]>([]);
  const [timeUntilNext, setTimeUntilNext] = useState<string>('');
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize and setup reminder scheduler
  useEffect(() => {
    setCurrentTime(new Date());
    const settings = getSettings();
    setRemindersEnabled(settings.remindersEnabled);

    // Request notification permission on first load
    if (settings.notificationsEnabled) {
      requestNotificationPermission().catch(() => {});
    }

    // Update reminders list and schedule next reminder
    updateRemindersDisplay();

    // Update time every second
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    if (!currentTime || !remindersEnabled) return;

    const settings = getSettings();
    const nextReminderTime = calculateNextReminderDate(settings.startTime);

    if (!nextReminderTime) return;

    const timeUntil = nextReminderTime.getTime() - currentTime.getTime();

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Schedule next reminder
    if (timeUntil > 0) {
      timeoutRef.current = setTimeout(() => {
        triggerReminder();
        updateRemindersDisplay();
      }, timeUntil);
    }
  }, [currentTime, remindersEnabled]);

  function calculateNextReminderDate(startTime: string): Date | null {
    const [hours, minutes] = startTime.split(':').map(Number);
    if (!currentTime) return null;

    const reminders = generateReminders(startTime);
    const upcomingReminder = reminders.find(r => !r.isPast);

    if (!upcomingReminder) return null;

    const [remHours, remMinutes] = upcomingReminder.time.split(':').map(Number);
    const reminderDate = new Date(currentTime);
    reminderDate.setHours(remHours, remMinutes, 0, 0);

    if (reminderDate < currentTime) {
      reminderDate.setDate(reminderDate.getDate() + 1);
    }

    return reminderDate;
  }

  function updateRemindersDisplay() {
    const settings = getSettings();
    const reminders = generateReminders(settings.startTime);
    setReminders(reminders);

    const timeUntil = getTimeUntilNextReminder(settings.startTime);
    if (timeUntil) {
      const formatted = `${timeUntil.hours}h ${timeUntil.minutes}m ${timeUntil.seconds}s`;
      setTimeUntilNext(formatted);
    }
  }

  function triggerReminder() {
    const settings = getSettings();
    const now = new Date();

    // Update last reminder time
    updateSettings({
      ...settings,
      lastReminderTime: now.toISOString(),
    });

    // Show in-app toast
    toast({
      title: 'Time to drink water! 💧',
      description: 'Stay hydrated and healthy.',
      duration: 5000,
    });

    // Show browser notification if enabled and page is in background
    if (settings.notificationsEnabled && !isPageVisible()) {
      showBrowserNotification('Time to drink water!', {
        body: 'Stay hydrated and healthy.',
        tag: 'hydration-reminder',
      });
    }
  }

  function handleQuickDrink() {
    const settings = getSettings();
    updateSettings({
      ...settings,
      lastReminderTime: new Date().toISOString(),
    });

    toast({
      title: 'Great! 👍',
      description: 'You drank water. Keep it up!',
      duration: 3000,
    });
  }

  function toggleReminders() {
    const settings = getSettings();
    const newEnabled = !remindersEnabled;
    setRemindersEnabled(newEnabled);
    updateSettings({
      ...settings,
      remindersEnabled: newEnabled,
    });
  }

  if (!currentTime) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className="w-full space-y-6">
      {/* Current Time Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border-blue-200 dark:border-blue-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl text-blue-900 dark:text-blue-100">
                {formattedTime}
              </CardTitle>
              <CardDescription className="text-blue-700 dark:text-blue-300">
                Current time
              </CardDescription>
            </div>
            <Droplet className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </CardHeader>
      </Card>

      {/* Next Reminder Card */}
      {remindersEnabled && timeUntilNext && (
        <Card className="border-2 border-blue-500 dark:border-blue-600 bg-blue-50 dark:bg-blue-950">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100">Next Reminder In</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 font-mono mb-4">
              {timeUntilNext}
            </div>
            <Button
              onClick={handleQuickDrink}
              size="lg"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg py-6"
            >
              <Droplet className="w-5 h-5 mr-2" />
              I Drank Water
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Reminders Status */}
      <Card className="border-blue-200 dark:border-blue-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-blue-900 dark:text-blue-100">Today's Reminders</CardTitle>
              <CardDescription>
                {reminders.filter(r => !r.isPast).length} remaining
              </CardDescription>
            </div>
            <Button
              onClick={toggleReminders}
              variant={remindersEnabled ? 'default' : 'outline'}
              size="sm"
              className={remindersEnabled ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              {remindersEnabled ? 'On' : 'Off'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {reminders.map((reminder, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                <span className="font-mono text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {reminder.time}
                </span>
                <Badge
                  variant={reminder.isPast ? 'secondary' : 'default'}
                  className={
                    reminder.isPast
                      ? 'bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      : 'bg-blue-600 dark:bg-blue-700 text-white'
                  }
                >
                  {reminder.isPast ? 'Passed' : 'Upcoming'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Status Info */}
      <div className="text-center text-sm text-gray-600 dark:text-gray-400 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800">
        <p>Reminders are {remindersEnabled ? 'enabled' : 'disabled'}</p>
        <p className="text-xs mt-1">The app will remind you every 2 hours to drink water</p>
      </div>
    </div>
  );
}
