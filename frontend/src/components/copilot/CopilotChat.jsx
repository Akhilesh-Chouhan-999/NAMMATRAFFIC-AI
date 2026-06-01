import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { chat } from '../../api/copilot';

const SUGGESTED_QUESTIONS = [
  'Which area will face highest congestion tomorrow?',
  'Why is demand high in Koramangala?',
  'How will rain impact traffic?',
  'What actions should be taken for Critical zones?',
];

const DEMO_RESPONSES = {
  default: `Based on current traffic intelligence data for **Bengaluru**, here's my analysis:

**📊 Current Situation:**
- Marathahalli corridor shows **Critical demand (96)** — immediately actionable
- Koramangala and MG Road at **High risk (88-92)**
- Weather patterns suggest continued pressure through evening peak hours

**🔮 Predictions:**
- Tomorrow's 8-10 AM peak will likely see 15-20% above-normal demand on ORR
- Rain probability increases demand spikes by ~24% historically

**✅ Recommended Actions:**
1. Deploy adaptive signal control on Outer Ring Road
2. Activate variable message signs at Tin Factory & Marathahalli junction
3. Coordinate BMTC for surge bus frequency

Shall I drill deeper into any specific zone or time window?`,
};

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-sm shrink-0">
        🤖
      </div>
      <div className="glass-card px-4 py-3">
        <div className="flex gap-1 items-center">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 bg-primary/60 rounded-full"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CopilotChat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `👋 Hello! I'm the **NammaTraffic AI Copilot** — your intelligent traffic analysis assistant for Bengaluru.

I can help you with:
- 🗺️ **Zone-level congestion analysis** and predictions
- 🌧️ **Weather impact** on traffic demand
- 📋 **Action recommendations** for risk mitigation  
- 📊 **Historical pattern** insights

What would you like to explore today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const res = await chat(history);
      const reply = res.data?.reply || res.data?.message || DEMO_RESPONSES.default;
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: DEMO_RESPONSES.default },
      ]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-full glass-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-xl">
          🤖
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">AI Traffic Copilot</h3>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-risk-low animate-pulse" />
            <span className="text-xs text-white/40">Online — Gemini Pro powered</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex items-end gap-2 mb-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-primary to-blue-500 text-dark-900 font-bold'
                  : 'bg-primary/20 border border-primary/30'
              }`}>
                {msg.role === 'user' ? 'U' : '🤖'}
              </div>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary text-dark-900 font-medium rounded-br-sm'
                  : 'glass-card text-white/80 rounded-bl-sm'
              }`}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Questions */}
      <div className="px-4 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="text-xs whitespace-nowrap px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/5">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about traffic, demand, or recommendations..."
            rows={1}
            className="input-dark flex-1 resize-none max-h-32"
            style={{ overflowY: 'auto' }}
          />
          <motion.button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary px-4 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ➤
          </motion.button>
        </div>
        <p className="text-xs text-white/20 mt-2">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
