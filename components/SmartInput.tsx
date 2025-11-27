import React, { useState, useRef } from 'react';
import { parseTaskInput } from '../services/aiService';
import { Task, Priority } from '../types';

interface SmartInputProps {
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
}

export const SmartInput: React.FC<SmartInputProps> = ({ onAddTask }) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const parsed = parseTaskInput(inputText);
    onAddTask({
      title: parsed.title,
      priority: parsed.priority,
      dueAt: parsed.dueAt,
      tags: parsed.tags,
      description: ''
    });
    setInputText('');
  };

  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
      };
      
      recognition.start();
    } else {
      alert("Voice recognition not supported in this browser.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsScanning(true);
      // Mock OCR process
      setTimeout(() => {
        setInputText(`Review document: ${file.name}`);
        setIsScanning(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 1500);
    }
  };

  const addQuickTime = (type: '2hrs' | 'tmr' | 'eve' | 'nextWeek') => {
      // This is just a helper to append text that the AI parser understands, 
      // OR we can directly create a task.
      // To keep "Input is Title" rule, we append text for the user to confirm.
      let suffix = "";
      if (type === '2hrs') suffix = " in 2 hours";
      if (type === 'tmr') suffix = " tomorrow";
      if (type === 'eve') suffix = " this evening";
      if (type === 'nextWeek') suffix = " next week";
      
      setInputText(prev => prev + suffix);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center gap-2">
            <input
            type="text"
            className="w-full pl-4 pr-24 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            placeholder="Type 'Call client tomorrow high priority'..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isScanning}
            />
            <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-md transition-colors"
            >
                <i className="fa-solid fa-plus"></i>
            </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
            <button 
                onClick={startListening}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
                <i className="fa-solid fa-microphone"></i> {isListening ? 'Listening...' : 'Voice'}
            </button>
            <button 
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${isScanning ? 'bg-blue-100 text-blue-600 animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
                <i className="fa-solid fa-camera"></i> {isScanning ? 'Scanning...' : 'OCR / Scan'}
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
            />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
            <button onClick={() => addQuickTime('2hrs')} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-xs hover:bg-indigo-100 whitespace-nowrap">+2h</button>
            <button onClick={() => addQuickTime('eve')} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-xs hover:bg-indigo-100 whitespace-nowrap">Eve</button>
            <button onClick={() => addQuickTime('tmr')} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-xs hover:bg-indigo-100 whitespace-nowrap">Tmr</button>
            <button onClick={() => addQuickTime('nextWeek')} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-xs hover:bg-indigo-100 whitespace-nowrap">Wk</button>
        </div>
      </div>
    </div>
  );
};