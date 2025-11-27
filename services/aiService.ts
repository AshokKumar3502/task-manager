import { Priority, Task, AiParseResult } from '../types';

/**
 * Parses natural language input to extract task details using Regex rules (Mock AI).
 * Does NOT change the original title text as per requirements.
 */
export const parseTaskInput = (text: string): AiParseResult => {
  const lowerText = text.toLowerCase();
  
  let priority: Priority = 'Medium';
  if (lowerText.includes('high priority') || lowerText.includes('urgent') || lowerText.includes('asap')) {
    priority = 'High';
  } else if (lowerText.includes('low priority') || lowerText.includes('whenever')) {
    priority = 'Low';
  }

  // Simple date extraction logic (mock)
  let dueAt: string | undefined = undefined;
  const now = new Date();
  
  if (lowerText.includes('tomorrow')) {
    const tmr = new Date(now);
    tmr.setDate(tmr.getDate() + 1);
    tmr.setHours(9, 0, 0, 0); // Default to 9 AM
    dueAt = tmr.toISOString();
  } else if (lowerText.includes('tonight') || lowerText.includes('this evening')) {
    const eve = new Date(now);
    eve.setHours(19, 0, 0, 0);
    dueAt = eve.toISOString();
  } else if (lowerText.includes('next week')) {
    const next = new Date(now);
    next.setDate(next.getDate() + 7);
    next.setHours(9, 0, 0, 0);
    dueAt = next.toISOString();
  }

  // Tag extraction (hashtags)
  const tags = (text.match(/#[a-zA-Z0-9]+/g) || []).map(tag => tag.substring(1));

  return {
    title: text, // Keep exact text
    priority,
    dueAt,
    tags,
  };
};

/**
 * Simulates AI suggestion for next tasks based on priority and due date.
 */
export const getAiSuggestions = (tasks: Task[]): Task[] => {
  const pending = tasks.filter(t => !t.completed);
  
  // Sort by Priority (High > Medium > Low) then by Due Date
  return pending.sort((a, b) => {
    const pMap: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
    if (pMap[a.priority] !== pMap[b.priority]) {
      return pMap[b.priority] - pMap[a.priority];
    }
    const dateA = a.dueAt ? new Date(a.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
    const dateB = b.dueAt ? new Date(b.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
    return dateA - dateB;
  }).slice(0, 3);
};

export const getSmartResponse = (msg: string): string => {
  const lower = msg.toLowerCase();
  if (lower.includes('hello') || lower.includes('hi')) return "Hello! I'm here to help you organize your day. What tasks are on your mind?";
  if (lower.includes('suggest') || lower.includes('what should i do')) return "Based on your list, I recommend tackling your High Priority tasks first. Check the 'Suggestions' tab!";
  if (lower.includes('thank')) return "You're welcome! Let's get things done.";
  return "I've noted that. You can add it as a task directly, or ask me to schedule something for you.";
};