import React, { useState } from 'react';
import { Task, UserSettings, ReminderFrequency } from '../types';
import { SmartInput } from './SmartInput';
import { TaskItem } from './TaskItem';
import { ChatAssistant } from './ChatAssistant';
import { ReminderModal } from './ReminderModal';
import { getAiSuggestions } from '../services/aiService';

interface DashboardProps {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  clearCompleted: () => void;
  settings: UserSettings;
  updateFrequency: (freq: ReminderFrequency) => void;
  onSendSummary: () => Promise<boolean>;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  addTask,
  updateTask,
  deleteTask,
  toggleComplete,
  clearCompleted,
  settings,
  updateFrequency,
  onSendSummary,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'completed' | 'high'>('all');
  const [reminderTask, setReminderTask] = useState<Task | null>(null);
  const [isSendingSummary, setIsSendingSummary] = useState(false);

  // Statistics
  const total = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = total - completedCount;
  const progress = total === 0 ? 0 : (completedCount / total) * 100;

  // Filter Logic
  const filteredTasks = tasks.filter(t => {
    if (activeTab === 'pending') return !t.completed;
    if (activeTab === 'completed') return t.completed;
    if (activeTab === 'high') return t.priority === 'High' && !t.completed;
    return true;
  });

  // Sort: Pending first, then by createdAt desc
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Pie Chart Calculation
  const dashArray = `${progress}, 100`;

  const suggestions = getAiSuggestions(tasks);

  const handleManualSend = async () => {
    setIsSendingSummary(true);
    await onSendSummary();
    setIsSendingSummary(false);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 pb-20">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Ashok <span className="text-indigo-600">Assistant</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage tasks efficiently with AI & Telegram</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
            <button
                onClick={handleManualSend}
                disabled={isSendingSummary}
                className="flex items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-indigo-200 transition-all disabled:opacity-70 disabled:cursor-wait"
            >
                {isSendingSummary ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
                <span>Send All Tasks</span>
            </button>

            <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border border-slate-200">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">Every:</span>
                <select 
                    value={settings.reminderFrequencyMinutes}
                    onChange={(e) => updateFrequency(Number(e.target.value) as ReminderFrequency)}
                    className="bg-slate-50 border border-slate-200 text-sm rounded px-2 py-1 focus:outline-none focus:border-indigo-500 text-slate-700"
                >
                    <option value="5">5 Min</option>
                    <option value="15">15 Min</option>
                    <option value="30">30 Min</option>
                    <option value="60">1 Hour</option>
                </select>
            </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Input + Stats + AI */}
        <div className="space-y-6">
            {/* Input Section */}
            <section>
                <h2 className="text-lg font-semibold text-slate-800 mb-3">New Task</h2>
                <SmartInput onAddTask={addTask} />
            </section>

            {/* Stats Card */}
            <section className="bg-indigo-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4">
                    <i className="fa-solid fa-chart-pie text-9xl"></i>
                </div>
                <div className="flex items-center justify-between relative z-10">
                    <div>
                        <p className="text-indigo-200 text-sm font-medium uppercase tracking-wider">Progress</p>
                        <h3 className="text-3xl font-bold mt-1">{Math.round(progress)}%</h3>
                        <p className="text-sm text-indigo-100 mt-2 opacity-80">{completedCount} of {total} tasks done</p>
                    </div>
                    <div className="w-16 h-16 relative">
                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#6366f1" strokeWidth="4" className="opacity-30"/>
                            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="white" strokeWidth="4" strokeDasharray={dashArray} />
                        </svg>
                    </div>
                </div>
            </section>

             {/* AI Suggestions (Only if tasks exist) */}
             {suggestions.length > 0 && (
                 <section className="bg-orange-50 rounded-xl p-5 border border-orange-100">
                     <h3 className="text-orange-800 font-bold text-sm mb-3 flex items-center gap-2">
                        <i className="fa-solid fa-lightbulb"></i> Suggested Focus
                     </h3>
                     <ul className="space-y-2">
                         {suggestions.map(t => (
                             <li key={t.id} className="text-sm text-orange-900 bg-white/60 p-2 rounded border border-orange-100/50 truncate">
                                 {t.title}
                             </li>
                         ))}
                     </ul>
                 </section>
             )}

            {/* Chat Assistant (Desktop mainly, stacks on mobile) */}
            <ChatAssistant />
        </div>

        {/* Right Col: Task List */}
        <div className="lg:col-span-2 space-y-4">
            
            {/* Tabs */}
            <div className="flex items-center justify-between overflow-x-auto pb-2 border-b border-slate-200">
                <div className="flex gap-1">
                    {(['all', 'pending', 'high', 'completed'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap
                                ${activeTab === tab ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                {completedCount > 0 && (
                    <button onClick={clearCompleted} className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1 hover:bg-red-50 rounded transition-colors whitespace-nowrap">
                        Clear Done
                    </button>
                )}
            </div>

            {/* List */}
            <div className="space-y-3 min-h-[400px]">
                {filteredTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                        <i className="fa-regular fa-clipboard text-4xl mb-3 opacity-20"></i>
                        <p>No tasks found in this view.</p>
                    </div>
                ) : (
                    filteredTasks.map(task => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onUpdate={updateTask}
                            onDelete={deleteTask}
                            onToggle={toggleComplete}
                            onOpenReminder={setReminderTask}
                        />
                    ))
                )}
            </div>
        </div>
      </div>

      {/* Reminder Modal */}
      {reminderTask && (
        <ReminderModal 
            task={reminderTask} 
            onClose={() => setReminderTask(null)} 
        />
      )}
    </div>
  );
};