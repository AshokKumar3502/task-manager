import { Task } from '../types';
import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from '../constants';

const API_URL = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

export const isWithinISTWindow = (): boolean => {
  // IST is UTC+5:30
  // We can use built-in formatter to get hour in Asia/Kolkata
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hour12: false,
  });
  
  const currentHourIST = parseInt(formatter.format(new Date()), 10);
  
  // Window: 10:00 AM to 10:00 PM (22:00)
  return currentHourIST >= 10 && currentHourIST < 22;
};

export const sendTelegramMessage = async (text: string): Promise<boolean> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: 'HTML',
      }),
    });
    
    const data = await response.json();
    if (!data.ok) {
      console.error('Telegram API Error:', data);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Network Error sending Telegram message:', error);
    return false;
  }
};

export const formatTaskForSummary = (task: Task, index: number): string => {
  const statusIcon = task.priority === 'High' ? '🔥' : task.priority === 'Medium' ? '⭐' : '⚪';
  const timeIcon = task.dueAt ? '⏳' : '🚧';
  
  // Sanitize HTML characters
  const safeTitle = task.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  
  return `${index + 1}️⃣ <b>${safeTitle}</b> — ${statusIcon} ${task.priority} — ${timeIcon}`;
};

export const formatCompletedTask = (task: Task, index: number): string => {
   const statusIcon = task.priority === 'High' ? '🔥' : task.priority === 'Medium' ? '⭐' : '⚪';
   const safeTitle = task.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
   return `${index + 1}️⃣ <s>${safeTitle}</s> — ${statusIcon} ${task.priority}`;
};

export const sendTelegramSummary = async (tasks: Task[]): Promise<boolean> => {
  const pending = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);
  
  // Build the message
  const now = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' });
  
  let msg = `📅 Date: ${now}\n`;
  msg += `────────────────\n`;
  msg += `⏳ <b>Pending Tasks (${pending.length})</b>\n`;
  msg += `────────────────\n`;
  
  if (pending.length === 0) {
    msg += `<i>No pending tasks! Great job.</i>\n`;
  } else {
    msg += pending.map((t, i) => formatTaskForSummary(t, i)).join('\n') + '\n';
  }
  
  msg += `\n✅ <b>Completed Tasks (${completed.length})</b>\n`;
  msg += `────────────────\n`;
  
  if (completed.length === 0) {
    msg += `<i>No tasks completed yet.</i>\n`;
  } else {
    msg += completed.map((t, i) => formatCompletedTask(t, i)).join('\n') + '\n';
  }
  
  msg += `\n📈 Status: ${completed.length} done | ${pending.length} pending`;
  
  return sendTelegramMessage(msg);
};

export const sendSingleTaskReminder = async (task: Task): Promise<boolean> => {
    const createdAt = new Date(task.createdAt).toLocaleString('en-IN');
    const dueAt = task.dueAt ? new Date(task.dueAt).toLocaleString('en-IN') : "Not set";
    const safeTitle = task.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeDesc = task.description ? task.description.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : "No description";

    const msg = `<b>Task Reminder</b>
Title: <b>${safeTitle}</b>
Priority: ${task.priority}
Description: ${safeDesc}
Created At: ${createdAt}
Due At: ${dueAt}
Sent At: ${new Date().toLocaleTimeString('en-IN')}`;

    return sendTelegramMessage(msg);
};