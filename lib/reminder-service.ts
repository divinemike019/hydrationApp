// Reminder scheduling and calculation logic

export interface Reminder {
  time: string; // HH:MM format
  isPast: boolean;
}

export function generateReminders(startTime: string): Reminder[] {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const reminders: Reminder[] = [];
  
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  
  // Generate 8 reminders: every 2 hours for 14 hours
  for (let i = 0; i < 8; i++) {
    const totalMinutes = startHour * 60 + startMin + (i * 120);
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    const time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    
    const reminderHour = hours;
    const reminderMin = minutes;
    const isPast = reminderHour < currentHour || 
                   (reminderHour === currentHour && reminderMin < currentMin);
    
    reminders.push({ time, isPast });
  }
  
  return reminders;
}

export function getNextReminder(startTime: string): Reminder | null {
  const reminders = generateReminders(startTime);
  const upcomingReminder = reminders.find(r => !r.isPast);
  return upcomingReminder || null;
}

export function getTimeUntilNextReminder(startTime: string): {
  hours: number;
  minutes: number;
  seconds: number;
} | null {
  const nextReminder = getNextReminder(startTime);
  if (!nextReminder) return null;
  
  const [hours, minutes] = nextReminder.time.split(':').map(Number);
  const now = new Date();
  
  let reminderDate = new Date();
  reminderDate.setHours(hours, minutes, 0, 0);
  
  // If the time has already passed today, it's for tomorrow
  if (reminderDate < now) {
    reminderDate.setDate(reminderDate.getDate() + 1);
  }
  
  const diff = reminderDate.getTime() - now.getTime();
  const totalSeconds = Math.floor(diff / 1000);
  
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function calculateNextReminderTime(startTime: string): Date | null {
  const nextReminder = getNextReminder(startTime);
  if (!nextReminder) return null;
  
  const [hours, minutes] = nextReminder.time.split(':').map(Number);
  const nextReminderDate = new Date();
  nextReminderDate.setHours(hours, minutes, 0, 0);
  
  // If the time has already passed today, it's for tomorrow
  if (nextReminderDate < new Date()) {
    nextReminderDate.setDate(nextReminderDate.getDate() + 1);
  }
  
  return nextReminderDate;
}
