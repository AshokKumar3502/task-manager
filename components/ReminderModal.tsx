import React, { useState } from 'react';
import { Task } from '../types';
import { sendSingleTaskReminder } from '../services/telegramService';

interface ReminderModalProps {
  task: Task;
  onClose: () => void;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({ task, onClose }) => {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSend = async () => {
    setSending(true);
    const success = await sendSingleTaskReminder(task);
    setSending(false);
    setStatus(success ? 'success' : 'error');
    if (success) {
      setTimeout(onClose, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all scale-100">
        <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center text-white">
          <h3 className="font-bold text-lg"><i className="fa-brands fa-telegram mr-2"></i>Telegram Reminder</h3>
          <button onClick={onClose} className="hover:text-indigo-200 transition-colors"><i className="fa-solid fa-xmark text-xl"></i></button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Task</label>
            <p className="text-lg font-medium text-slate-800 leading-snug mt-1">{task.title}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority</label>
              <div className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                ${task.priority === 'High' ? 'bg-red-100 text-red-800' : 
                  task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-slate-100 text-slate-800'}`}>
                {task.priority}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Due</label>
              <p className="text-sm text-slate-700 mt-1">
                {task.dueAt ? new Date(task.dueAt).toLocaleString() : 'Not scheduled'}
              </p>
            </div>
          </div>

          {status === 'success' && (
            <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm flex items-center gap-2">
              <i className="fa-solid fa-check-circle"></i> Sent successfully!
            </div>
          )}
          
          {status === 'error' && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
              <i className="fa-solid fa-circle-exclamation"></i> Failed to send. Check console.
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
            <button 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleSend} 
                disabled={sending || status === 'success'}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
                {sending ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-regular fa-paper-plane"></i>}
                {sending ? 'Sending...' : 'Send via Telegram'}
            </button>
        </div>
      </div>
    </div>
  );
};