import React from 'react';
import { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onOpenReminder: (task: Task) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete, onToggle, onOpenReminder }) => {
  const formattedDate = new Date(task.createdAt).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });

  const dueStr = task.dueAt ? new Date(task.dueAt).toLocaleString('en-IN', {
    weekday: 'short', hour: '2-digit', minute: '2-digit'
  }) : null;

  const priorityColor = {
    High: 'border-l-4 border-l-red-500',
    Medium: 'border-l-4 border-l-yellow-400',
    Low: 'border-l-4 border-l-slate-300',
  };

  return (
    <div className={`group bg-white rounded-lg p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200 relative ${priorityColor[task.priority]} ${task.completed ? 'opacity-60' : ''}`}>
      
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button 
          onClick={() => onToggle(task.id)}
          className={`mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors 
            ${task.completed ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300 text-transparent hover:border-indigo-400'}`}
        >
          <i className="fa-solid fa-check text-xs"></i>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={`text-base font-medium text-slate-800 leading-tight break-words ${task.completed ? 'line-through text-slate-500' : ''}`}>
            {task.title}
          </h4>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <i className="fa-regular fa-clock"></i> {formattedDate}
            </span>
            {dueStr && (
              <span className={`flex items-center gap-1 font-medium ${task.completed ? '' : 'text-indigo-600'}`}>
                <i className="fa-regular fa-calendar-check"></i> Due: {dueStr}
              </span>
            )}
             <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider
                ${task.priority === 'High' ? 'bg-red-50 text-red-600' : 
                  task.priority === 'Medium' ? 'bg-yellow-50 text-yellow-600' : 
                  'bg-slate-100 text-slate-500'}`}>
                {task.priority}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-3 pt-3 border-t border-slate-50">
         <button 
            onClick={() => onOpenReminder(task)}
            className="text-slate-400 hover:text-indigo-600 text-sm transition-colors flex items-center gap-1"
            title="Send Telegram Reminder"
         >
            <i className="fa-regular fa-paper-plane"></i> <span className="text-xs">Remind</span>
         </button>
         <button 
            onClick={() => onDelete(task.id)}
            className="text-slate-400 hover:text-red-500 text-sm transition-colors flex items-center gap-1"
            title="Delete Task"
         >
            <i className="fa-regular fa-trash-can"></i> <span className="text-xs">Delete</span>
         </button>
      </div>
    </div>
  );
};