import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Dashboard } from './components/Dashboard';
import { Task, UserSettings, ReminderFrequency } from './types';
import { loadTasks, saveTasks, loadSettings, saveSettings } from './services/storage';
import { sendTelegramSummary, isWithinISTWindow } from './services/telegramService';
import { v4 as uuidv4 } from 'uuid'; // We'll implement a simple uuid locally if package not avail, but for this env we assume std generic logic or use date math
// Since we don't have 'uuid' package in this constrained environment, we use a helper.

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    reminderFrequencyMinutes: 60,
    lastReportSentAt: 0,
    darkMode: false,
  });

  // Load initial data
  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedSettings = loadSettings();
    setTasks(loadedTasks);
    setSettings(loadedSettings);
  }, []);

  // Save on changes
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Telegram Timer Logic
  useEffect(() => {
    const checkAndSendReminder = async () => {
      const now = Date.now();
      const lastSent = settings.lastReportSentAt;
      const freqMs = settings.reminderFrequencyMinutes * 60 * 1000;

      // 1. Check Time Window (10 AM - 10 PM IST)
      if (!isWithinISTWindow()) {
        return;
      }

      // 2. Check Frequency
      if (now - lastSent >= freqMs) {
        try {
          const success = await sendTelegramSummary(tasks);
          if (success) {
            setSettings(prev => ({ ...prev, lastReportSentAt: now }));
            console.log('Telegram summary sent successfully');
          }
        } catch (error) {
          console.error('Failed to send automatic telegram summary', error);
        }
      }
    };

    const intervalId = setInterval(checkAndSendReminder, 60000); // Check every minute
    return () => clearInterval(intervalId);
  }, [tasks, settings]);

  // Task Operations
  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      completed: false,
      ...taskData,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleComplete = (id: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const updateFrequency = (minutes: ReminderFrequency) => {
    setSettings(prev => ({ ...prev, reminderFrequencyMinutes: minutes }));
  };

  // Manual Summary Send
  const sendSummaryNow = async (): Promise<boolean> => {
    try {
      const success = await sendTelegramSummary(tasks);
      if (success) {
        // Update last sent time so we don't get an immediate duplicate auto-message
        setSettings(prev => ({ ...prev, lastReportSentAt: Date.now() }));
      }
      return success;
    } catch (error) {
      console.error('Manual summary failed', error);
      return false;
    }
  };

  return (
    <div className={`min-h-screen ${settings.darkMode ? 'dark' : ''}`}>
      <Dashboard
        tasks={tasks}
        addTask={addTask}
        updateTask={updateTask}
        deleteTask={deleteTask}
        toggleComplete={toggleComplete}
        clearCompleted={clearCompleted}
        settings={settings}
        updateFrequency={updateFrequency}
        onSendSummary={sendSummaryNow}
      />
    </div>
  );
}