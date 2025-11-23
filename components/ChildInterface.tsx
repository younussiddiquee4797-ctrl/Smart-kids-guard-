import React, { useState } from 'react';
import { AlertTriangle, MessageCircle, Star, Lock, Battery, Wifi, ShieldCheck } from 'lucide-react';
import { AppUsage } from '../types';
import { getSafetyBotResponse } from '../services/geminiService';

interface ChildInterfaceProps {
  apps: AppUsage[];
  onSosTrigger: () => void;
  switchToParent: () => void;
}

const ChildInterface: React.FC<ChildInterfaceProps> = ({ apps, onSosTrigger, switchToParent }) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<{sender: 'bot'|'user', text: string}[]>([
    { sender: 'bot', text: "Hi! I'm Buddy. I'm here to keep you safe. How are you?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [loadingBot, setLoadingBot] = useState(false);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userMsg = inputText;
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setInputText('');
    setLoadingBot(true);

    const history = messages.map(m => `${m.sender}: ${m.text}`);
    const botResponse = await getSafetyBotResponse(history, userMsg);
    
    setMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);
    setLoadingBot(false);
  };

  return (
    <div className="min-h-screen bg-kid-bg flex flex-col font-sans">
      {/* Status Bar */}
      <div className="bg-white px-6 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-bold text-lg">9:41 AM</span>
          <span className="text-sm text-slate-400">| Wed, Oct 25</span>
        </div>
        <div className="flex items-center gap-4 text-slate-600">
          <Wifi size={20} />
          <Battery size={20} className="fill-current" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 flex flex-col gap-6 max-w-md mx-auto w-full">
        
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Hello, Alex! 👋</h1>
            <p className="text-slate-500">You have earned 5 stars today!</p>
          </div>
          <button onClick={switchToParent} className="p-2 bg-slate-200 rounded-full text-slate-500 hover:bg-slate-300 transition-colors">
            <Lock size={20} />
          </button>
        </div>

        {/* SOS Button */}
        <button 
          onClick={onSosTrigger}
          className="bg-red-500 hover:bg-red-600 active:scale-95 transition-all text-white rounded-3xl p-6 shadow-lg shadow-red-200 flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full animate-pulse-slow">
              <AlertTriangle size={32} />
            </div>
            <div className="text-left">
              <h2 className="text-2xl font-bold">EMERGENCY</h2>
              <p className="text-red-100">Tap to alert parents</p>
            </div>
          </div>
          <div className="bg-white/20 px-4 py-2 rounded-lg font-bold">SOS</div>
        </button>

        {/* Apps Grid */}
        <div>
          <h3 className="text-lg font-bold text-slate-700 mb-4">My Apps</h3>
          <div className="grid grid-cols-3 gap-4">
            {apps.map(app => (
              <div key={app.id} className={`flex flex-col items-center gap-2 ${app.isBlocked ? 'opacity-50 grayscale' : ''}`}>
                <div className="relative">
                  <img 
                    src={app.icon} 
                    alt={app.name} 
                    className="w-16 h-16 rounded-2xl shadow-md object-cover bg-white"
                  />
                  {app.isBlocked && (
                    <div className="absolute inset-0 bg-slate-900/50 rounded-2xl flex items-center justify-center">
                      <Lock className="text-white" size={24} />
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-slate-600 text-center truncate w-full">{app.name}</span>
              </div>
            ))}
            
            {/* Safety Bot Trigger */}
            <button 
              onClick={() => setChatOpen(true)}
              className="flex flex-col items-center gap-2"
            >
              <div className="w-16 h-16 rounded-2xl bg-kid-blue flex items-center justify-center shadow-md shadow-blue-200 text-white">
                <MessageCircle size={32} />
              </div>
              <span className="text-sm font-medium text-slate-600">Ask Buddy</span>
            </button>
          </div>
        </div>

        {/* Rewards / Status */}
        <div className="mt-auto bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-kid-green/20 p-2 rounded-xl text-emerald-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800">Protected Mode</h4>
              <p className="text-xs text-slate-500">Safe browsing is ON</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-amber-400 font-bold text-lg">
            <Star className="fill-current" /> 5
          </div>
        </div>
      </div>

      {/* Safety Chat Modal */}
      {chatOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md h-[80vh] sm:rounded-2xl flex flex-col shadow-2xl overflow-hidden rounded-t-2xl">
            <div className="bg-kid-blue p-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <div className="bg-white/20 p-2 rounded-full">
                  <MessageCircle size={20} />
                </div>
                <h3 className="font-bold">Chat with Buddy</h3>
              </div>
              <button onClick={() => setChatOpen(false)} className="hover:bg-white/20 p-1 rounded">Close</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                    msg.sender === 'user' 
                      ? 'bg-kid-blue text-white rounded-br-none' 
                      : 'bg-white text-slate-700 shadow-sm rounded-bl-none border border-slate-100'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {loadingBot && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl rounded-bl-none shadow-sm text-slate-400 text-sm italic">
                    Buddy is thinking...
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask something..."
                className="flex-1 bg-slate-100 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-kid-blue/50"
              />
              <button 
                onClick={handleSendMessage}
                className="bg-kid-blue text-white p-2 rounded-xl hover:bg-blue-500 transition-colors"
              >
                <ArrowIcon />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ArrowIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

export default ChildInterface;