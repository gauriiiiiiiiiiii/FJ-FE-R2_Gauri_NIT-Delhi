'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, Send, Sparkles, MapPin, Clock, IndianRupee, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useRideStore } from '@/store/rideStore';
import { popularLocations } from '@/data/mockData';
import { formatCurrency } from '@/lib/utils';

interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Suggested prompts for quick actions
const suggestions = [
  { label: 'Best route to airport', icon: MapPin },
  { label: 'Estimate fare India Gate → Red Fort', icon: IndianRupee },
  { label: 'Peak hours in Delhi', icon: Clock },
  { label: 'Safety tips for night rides', icon: Sparkles },
];

// Smart local AI responses (fallback when OpenAI unavailable)
function getLocalResponse(message: string, rideHistory: number): string {
  const lower = message.toLowerCase();

  if (lower.includes('fare') || lower.includes('cost') || lower.includes('price') || lower.includes('estimate')) {
    return `💰 **Fare Estimates in Delhi:**\n\n• **Economy:** ₹50 base + ₹12/km + ₹2/min\n• **Premium:** ₹100 base + ₹20/km + ₹3/min\n• **XL:** ₹150 base + ₹25/km + ₹4/min\n\nAverage Delhi ride (10 km): ₹170–₹400 depending on ride type.\n\nTip: Book during off-peak hours (10 AM – 4 PM) for the best rates!`;
  }

  if (lower.includes('route') || lower.includes('airport') || lower.includes('igi')) {
    return `✈️ **Getting to IGI Airport from Central Delhi:**\n\n• **Best route:** Via NH-48 / Delhi-Gurgaon Expressway (less traffic)\n• **Distance:** ~15–20 km from Connaught Place\n• **Estimated time:** 30–45 min (varies by traffic)\n• **Estimated fare:** ₹250–₹500\n\n🕐 **Pro tip:** Leave 1.5 hours before departure if traveling during morning (8-10 AM) or evening (5-8 PM) rush.`;
  }

  if (lower.includes('peak') || lower.includes('traffic') || lower.includes('busy') || lower.includes('hour')) {
    return `🕐 **Delhi Peak Hours:**\n\n• **Morning rush:** 8:00 AM – 10:30 AM\n• **Evening rush:** 5:00 PM – 8:00 PM\n• **Weekend peaks:** Saturday evenings, Sunday around markets\n\n**Areas to avoid during rush:**\n• ITO Junction\n• Ashram Chowk\n• Dhaula Kuan\n• Rajiv Chowk area\n\n💡 Surge pricing is typically 1.3x–2x during these hours. Book 15 min early for better matches!`;
  }

  if (lower.includes('safe') || lower.includes('night') || lower.includes('security')) {
    return `🛡️ **Safety Tips for Night Rides:**\n\n1. **Share your ride** details with a trusted contact\n2. **Verify** driver name, photo, and plate number before boarding\n3. **Track your ride** in real-time on the map\n4. **Prefer Premium** rides at night for verified, experienced drivers\n5. **Use in-app chat** instead of personal phone number\n6. **Emergency button** is available during active rides\n\n📍 Well-lit pickup points: Metro stations, shopping malls, and hospital entrances are safest.`;
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return `👋 Hello! I'm your RideShare AI assistant. I can help you with:\n\n• **Fare estimates** between Delhi locations\n• **Route suggestions** and traffic tips\n• **Peak hours** and surge pricing info\n• **Safety recommendations**\n• **Loyalty rewards** information\n\nWhat would you like to know?`;
  }

  if (lower.includes('loyalty') || lower.includes('reward') || lower.includes('point')) {
    return `🏆 **RideShare Loyalty Program:**\n\n• Earn **10 points** per ride\n• **Silver tier** (100 pts): 5% discount on all rides\n• **Gold tier** (500 pts): 10% discount + priority matching\n• **Platinum tier** (1000 pts): 15% discount + free upgrades\n\nYou have completed **${rideHistory} rides** so far. Keep riding to unlock more rewards!`;
  }

  if (lower.includes('share') || lower.includes('pool') || lower.includes('carpool')) {
    return `🚗 **Ride Sharing Benefits:**\n\n• **Save up to 40%** compared to solo rides\n• **Eco-friendly** – reduce carbon footprint\n• **Meet people** on similar routes\n\n**How it works:**\n1. Post your ride with route & time\n2. Others can join if going the same way\n3. Fare is split automatically\n\nCheck the "Ride Share" tab to find or offer shared rides!`;
  }

  return `🤖 Great question! Here's what I can help with:\n\n• **"Estimate fare from A to B"** – Get instant fare calculations\n• **"Best route to [destination]"** – Route & traffic guidance\n• **"Peak hours"** – Know when surge pricing applies\n• **"Safety tips"** – Ride safely day and night\n• **"Loyalty rewards"** – Track your points and tier\n• **"Ride sharing"** – Save money with carpooling\n\nTry asking about any Delhi location or ride-related topic!`;
}

// Attempt OpenAI API call
async function callOpenAI(messages: { role: string; content: string }[]): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  if (!apiKey || apiKey === 'PLACEHOLDER') return null;

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful AI assistant for a ride-sharing app in Delhi, India. Help users with ride estimates, route suggestions, safety tips, and general queries. Use INR for currency. Be concise and friendly.',
          },
          ...messages,
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  }
}

export default function AIAssistantPage() {
  const { user } = useAuthStore();
  const { rides } = useRideStore();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Send welcome message on mount
  useEffect(() => {
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: `👋 Hi ${user?.firstName || 'there'}! I'm your AI ride assistant. Ask me about fares, routes, peak hours, safety tips, or anything ride-related in Delhi!`,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, [user?.firstName]);

  const handleSend = useCallback(
    async (text?: string) => {
      const msg = (text || input).trim();
      if (!msg) return;
      setInput('');

      const userMsg: AIMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: msg,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      // Try OpenAI first, fall back to local intelligence
      const chatHistory = messages.map((m) => ({ role: m.role, content: m.content }));
      chatHistory.push({ role: 'user', content: msg });

      const aiResponse = await callOpenAI(chatHistory);
      const response = aiResponse || getLocalResponse(msg, rides.length);

      const assistantMsg: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsLoading(false);
    },
    [input, messages, rides.length]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <Bot className="w-6 h-6 text-olive-600" />
          AI Ride Assistant
        </h1>
        <p className="text-sm text-olive-500 mt-1">
          Powered by OpenAI — get fare estimates, route tips, and ride guidance
        </p>
      </div>

      <div className="card shadow-soft overflow-hidden" style={{ height: 'calc(100vh - 220px)', minHeight: 500 }}>
        {/* Messages area */}
        <div
          className="overflow-y-auto p-4 space-y-4"
          style={{ height: 'calc(100% - 140px)' }}
          role="log"
          aria-label="AI assistant conversation"
          aria-live="polite"
        >
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-olive-600 text-white rounded-br-md'
                    : 'bg-olive-50 dark:bg-olive-950 rounded-bl-md'
                }`}
                style={msg.role !== 'user' ? { color: 'var(--fg)' } : undefined}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-olive-500" aria-hidden="true" />
                    <span className="text-xs font-semibold text-olive-500">AI Assistant</span>
                  </div>
                )}
                <div className="text-sm whitespace-pre-line">{msg.content}</div>
                <p
                  className={`text-xs mt-1.5 ${msg.role === 'user' ? 'text-white/50' : 'text-olive-400'}`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-olive-50 dark:bg-olive-950 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-olive-500 animate-spin" aria-hidden="true" />
                <span className="text-sm text-olive-500">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div className="px-4 py-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {suggestions.map((s) => (
              <button
                key={s.label}
                onClick={() => handleSend(s.label)}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-olive-50 dark:bg-olive-950 text-olive-600 dark:text-olive-400 hover:bg-olive-100 dark:hover:bg-olive-900 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <s.icon className="w-3.5 h-3.5" aria-hidden="true" />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input area */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--card-border)' }}>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about fares, routes, safety..."
              className="input-base flex-1"
              disabled={isLoading}
              aria-label="AI assistant message input"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2.5 rounded-xl bg-olive-600 text-white disabled:opacity-50 hover:bg-olive-700 transition-colors"
              aria-label="Send message to AI assistant"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
