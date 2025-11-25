import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// --- Icons (Inline SVGs for zero dependencies) ---
const BotIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const SendIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const AlertIcon = () => (
  <svg className="w-6 h-6 text-red-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    { role: 'system', content: 'Hello! I am your AI Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);
  const [sessionId] = useState(() => `sess_${Math.random().toString(36).substr(2, 9)}`);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chat', {
        sessionId: sessionId,
        message: userMsg.content
      });

      const data = response.data;
      
      // Simulate a small delay for realism
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        if (data.escalate) {
          setIsEscalated(true);
          setMessages(prev => [...prev, { 
            role: 'alert', 
            content: `ESCALATION TRIGGERED: ${data.reason || "Connecting to human agent..."}` 
          }]);
        }
        setIsLoading(false);
      }, 600);

    } catch (error) {
      console.error("Error:", error);
      setIsLoading(false);
    }
  };

  return (
    // MAIN CONTAINER: Gradient Background
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-1000 ${isEscalated ? 'bg-gradient-to-br from-red-900 to-gray-900' : 'bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900'}`}>
      
      {/* CHAT CARD: Glassmorphism Effect */}
      <div className="w-full max-w-lg bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[80vh]">
        
        {/* HEADER */}
        <div className={`p-4 border-b border-white/10 flex items-center justify-between ${isEscalated ? 'bg-red-500/20' : 'bg-white/5'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${isEscalated ? 'bg-red-500' : 'bg-blue-500'} shadow-lg shadow-blue-500/30`}>
              {isEscalated ? <AlertIcon /> : <BotIcon />}
            </div>
            <div>
              <h1 className="text-white font-bold text-lg tracking-wide">
                {isEscalated ? 'Support Escalated' : 'AI Assistant'}
              </h1>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isEscalated ? 'bg-red-400 animate-ping' : 'bg-green-400'}`}></span>
                <p className="text-xs text-gray-400 font-medium">
                  {isEscalated ? 'Live Agent Joined' : 'Online • v2.0'}
                </p>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-gray-500 font-mono">ID: {sessionId}</div>
        </div>

        {/* MESSAGES AREA */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              
              {/* Avatar for Bot */}
              {msg.role !== 'user' && msg.role !== 'alert' && (
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center mr-2 mt-1 shadow-lg">
                  <BotIcon />
                </div>
              )}

              {/* Message Bubble */}
              <div 
                className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-md ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none bg-gradient-to-r from-blue-600 to-blue-500' 
                    : msg.role === 'alert'
                    ? 'bg-red-500/10 border border-red-500/50 text-red-200 w-full text-center font-bold tracking-wide'
                    : 'bg-gray-800 text-gray-100 rounded-tl-none border border-gray-700'
                }`}
              >
                {msg.content}
              </div>

              {/* Avatar for User */}
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center ml-2 mt-1">
                  <UserIcon />
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center mr-2">
                <BotIcon />
              </div>
              <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-700 flex gap-1 items-center h-12">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* INPUT AREA */}
        <div className="p-4 bg-gray-900/50 backdrop-blur-md border-t border-white/5">
          {!isEscalated ? (
            <form onSubmit={sendMessage} className="relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="w-full bg-gray-800 text-white placeholder-gray-500 pl-4 pr-12 py-3 rounded-xl border border-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <button 
                type="submit" 
                disabled={isLoading}
                className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SendIcon />
              </button>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center gap-2 text-red-400 animate-pulse">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="font-semibold text-sm">Session Locked. Agent is reviewing.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ChatInterface;