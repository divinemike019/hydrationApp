'use client';

import { useState } from 'react';
import { HydrationDashboard } from '@/components/hydration-dashboard';
import { ReminderSettings } from '@/components/reminder-settings';
import { Button } from '@/components/ui/button';
import { Droplet, Settings } from 'lucide-react';
import { HydrationSettings } from '@/lib/storage';

export default function Home() {
  const [showSettings, setShowSettings] = useState(false);

  const handleSettingsChange = (settings: HydrationSettings) => {
    // Trigger re-render of dashboard when settings change
    setShowSettings(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 dark:bg-blue-700 rounded-full p-3">
              <Droplet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                Hydration Reminder
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Stay healthy, drink water regularly
              </p>
            </div>
          </div>
          <Button
            onClick={() => setShowSettings(!showSettings)}
            variant={showSettings ? 'default' : 'outline'}
            size="icon"
            className={showSettings ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400'}
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        {showSettings ? (
          <ReminderSettings onSettingsChange={handleSettingsChange} />
        ) : (
          <HydrationDashboard />
        )}
      </div>
    </main>
  );
}
