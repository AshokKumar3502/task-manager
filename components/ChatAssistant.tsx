import React, { useState, useEffect, useRef } from 'react';
import { getSmartResponse } from '../services/aiService';

export const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: "Hi Ashok! I'm your task assistant. Need suggestions?" }
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');

    // Simulate AI delay
    setTimeout(() => {
        const reply = getSmartResponse(userMsg);
        setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    }, 600);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[400px]">
      <div className="p-4 border-b border-slate-100 bg-indigo-50/50 rounded-t-xl">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <i className="fa-solid fa-wand-magic-sparkles text-indigo-500"></i> AI Assistant
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                    m.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-slate-100 text-slate-800 rounded-tl-none'
                }`}>
                    {m.text}
                </div>
            </div>
        ))}
        <div ref={endRef}></div>
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-slate-100 flex gap-2">
        <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for suggestions..." 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button type="submit" className="bg-indigo-600 text-white rounded-lg px-3 py-2 hover:bg-indigo-700 transition-colors">
            <i className="fa-solid fa-arrow-up"></i>
        </button>
      </form>
    </div>
  );
};