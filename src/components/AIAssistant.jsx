import { useState, useRef, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { MessageSquareCode, Send, Sparkles, User2, Bot, ArrowRight } from 'lucide-react';

export default function AIAssistant() {
  const { aiHistory, sendAIMessage, loading: workspaceLoading } = useData();
  const [input, setInput] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');
  const [sending, setSending] = useState(false);
  const loading = workspaceLoading || sending;
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')}/api/health`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('AI service unavailable')))
      .then((health) => setApiStatus(health.aiConfigured ? 'ready' : 'fallback'))
      .catch(() => { if (!controller.signal.aborted) setApiStatus('offline'); });
    return () => controller.abort();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input;
    setInput('');
    setSending(true);
    try {
      const result = await sendAIMessage(text);
      setApiStatus(result?.source === 'api' ? 'ready' : result?.source === 'server-fallback' ? 'fallback' : 'offline');
    } finally {
      setSending(false);
    }
  };

  const handlePromptTemplate = async (templateText) => {
    if (loading) return;
    setSending(true);
    try {
      const result = await sendAIMessage(templateText);
      setApiStatus(result?.source === 'api' ? 'ready' : result?.source === 'server-fallback' ? 'fallback' : 'offline');
    } finally {
      setSending(false);
    }
  };

  // Scroll to bottom on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiHistory]);

  const templates = [
    { label: "Check Career Guide", prompt: "Explain how to evaluate compatibility scores in the Career Guide." },
    { label: "Productivity coaching", prompt: "How can I improve my daily focus score index using the Pomodoro timer?" },
    { label: "Learning roadmap suggestions", prompt: "Show me a 3-month sample roadmap for transitioning into Full-Stack Development." }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <MessageSquareCode size={24} className="text-gold" /> AI Assistant Console
        </h2>
        <p className="text-sm text-dark-muted">
          Query the coach, compile roadmap structures, and audit progress indicators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-210px)] min-h-[480px]">
        
        {/* Chat Console - Left Side (3 cols) */}
        <div className="lg:col-span-3 glass-card border-gold/10 p-4 flex flex-col justify-between h-full relative overflow-hidden">
          
          {/* Messages display */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
            {aiHistory.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  msg.sender === 'user'
                    ? 'bg-gold/15 border-gold/25 text-gold'
                    : 'bg-dark-surface border-gold/10 text-slate-300'
                }`}>
                  {msg.sender === 'user' ? <User2 size={14} /> : <Bot size={14} />}
                </div>

                {/* Bubble */}
                <div className={`rounded-xl p-3.5 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gold text-black font-semibold'
                    : 'bg-dark-surface/60 border border-gold/10 text-slate-200'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <span className={`block text-[8px] mt-1.5 font-mono text-right ${
                    msg.sender === 'user' ? 'text-black/60' : 'text-dark-muted'
                  }`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 mr-auto max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-dark-surface border border-gold/10 flex items-center justify-center text-slate-300">
                  <Bot size={14} />
                </div>
                <div className="rounded-xl p-3.5 bg-dark-surface/60 border border-gold/10 text-xs text-gold font-mono tracking-widest animate-pulse flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce"></span>
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form input */}
          <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-gold/5 bg-black/40">
            <input
              type="text"
              required
              maxLength={2000}
              disabled={loading}
              placeholder="Ask the AI OS Coach a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="input-field py-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-gold p-2.5 flex items-center justify-center flex-shrink-0"
            >
              <Send size={16} />
            </button>
          </form>

        </div>

        {/* Prompts Templates - Right Side (1 col) */}
        <div className="glass-card p-4 border-gold/10 h-full flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-white flex items-center gap-2 text-xs tracking-wider uppercase border-b border-gold/5 pb-2">
              <Sparkles size={14} className="text-gold animate-float" /> Prompt Queries
            </h3>
            <div className="space-y-2.5">
              {templates.map((tpl, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePromptTemplate(tpl.prompt)}
                  disabled={loading}
                  className="w-full p-3 rounded-lg text-left bg-dark-surface/20 border border-gold/5 hover:border-gold/20 hover:bg-gold/5 cursor-pointer transition-all duration-200 group text-[11px] text-slate-300 leading-relaxed flex items-center justify-between"
                >
                  <span className="truncate pr-2">{tpl.label}</span>
                  <ArrowRight size={12} className="text-dark-muted group-hover:text-gold transition-colors" />
                </button>
              ))}
            </div>
          </div>
          <div className="text-[9px] text-dark-muted font-mono uppercase text-center border-t border-gold/5 pt-3">
          {apiStatus === 'ready' ? 'GEMINI API CONNECTED' : apiStatus === 'fallback' ? 'API ONLINE · LOCAL MODE' : apiStatus === 'checking' ? 'CHECKING AI API…' : 'LOCAL COACH · API OFFLINE'}
          </div>
        </div>

      </div>
    </div>
  );
}

