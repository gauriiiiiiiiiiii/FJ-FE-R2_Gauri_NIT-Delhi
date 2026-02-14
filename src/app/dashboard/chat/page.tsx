'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageSquare, Send, Phone, Video, Smile, Wifi, WifiOff } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { useRideStore } from '@/store/rideStore';
import type { ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';

// Simulated driver responses (fallback when Socket.IO server unavailable)
const driverResponses = [
  "I'm on my way! Be there in 5 minutes.",
  "Got it, I'll wait near the main entrance.",
  "Sure, I'm wearing a blue jacket. You can spot me easily.",
  "No worries, take your time!",
  "I'm at the pickup point now.",
  "Could you share a landmark nearby?",
  "Traffic is a bit heavy, might take a couple more minutes.",
  "Perfect, see you soon!",
];

export default function ChatPage() {
  const { user } = useAuthStore();
  const { currentRide, rides } = useRideStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const activeRide = currentRide || rides.find((r) => r.status === 'confirmed' || r.status === 'in-progress');

  // Initialize Socket.IO connection
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

    const socket = io(socketUrl, {
      autoConnect: true,
      reconnectionAttempts: 3,
      timeout: 5000,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      console.log('[Socket.IO] Connected:', socket.id);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
      console.log('[Socket.IO] Disconnected');
    });

    socket.on('connect_error', () => {
      setSocketConnected(false);
      console.log('[Socket.IO] Connection failed — using local simulation');
    });

    // Listen for incoming messages from server
    socket.on('message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
      setIsTyping(false);
    });

    socket.on('typing', () => {
      setIsTyping(true);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Simulate initial driver message
  useEffect(() => {
    if (activeRide && messages.length === 0) {
      const timer = setTimeout(() => {
        setMessages([
          {
            id: generateId(),
            rideId: activeRide.id,
            senderId: activeRide.driver.id,
            senderName: activeRide.driver.name,
            senderType: 'driver',
            message: `Hi! I'm ${activeRide.driver.name}, your driver. I'm heading to your pickup location now.`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeRide]);

  // Simulate driver response (fallback when no real Socket.IO server)
  const simulateDriverResponse = useCallback(() => {
    if (!activeRide) return;
    setIsTyping(true);
    const delay = 1500 + Math.random() * 2000;
    setTimeout(() => {
      const response: ChatMessage = {
        id: generateId(),
        rideId: activeRide.id,
        senderId: activeRide.driver.id,
        senderName: activeRide.driver.name,
        senderType: 'driver',
        message: driverResponses[Math.floor(Math.random() * driverResponses.length)],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, delay);
  }, [activeRide]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeRide || !user) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      rideId: activeRide.id,
      senderId: String(user.id),
      senderName: `${user.firstName} ${user.lastName}`,
      senderType: 'user',
      message: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Try Socket.IO first, then fall back to simulation
    if (socketConnected && socketRef.current) {
      socketRef.current.emit('message', userMsg);
    } else {
      simulateDriverResponse();
    }
  };

  if (!activeRide) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
            <MessageSquare className="w-6 h-6 text-olive-600" />
            Live Chat
          </h1>
          <p className="text-sm text-olive-500 mt-1">Chat with your driver during an active ride</p>
        </div>
        <div className="card shadow-soft p-12 text-center" role="status">
          <MessageSquare className="w-12 h-12 text-olive-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-olive-500">No active ride. Book a ride to start chatting with your driver.</p>
          <p className="text-xs text-olive-400 mt-2">Live chat uses Socket.IO for real-time communication</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <MessageSquare className="w-6 h-6 text-olive-600" />
          Live Chat
        </h1>
        <p className="text-sm text-olive-500 mt-1">Coordinate pickup details with your driver</p>
      </div>

      <div className="card shadow-soft overflow-hidden" style={{ height: 'calc(100vh - 220px)', minHeight: 500 }}>
        {/* Chat header */}
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <div className="w-10 h-10 rounded-full bg-olive-200 dark:bg-olive-800 overflow-hidden">
            <img src={activeRide.driver.avatar} alt={`${activeRide.driver.name} avatar`} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{activeRide.driver.name}</p>
            <p className="text-xs flex items-center gap-1">
              {socketConnected ? (
                <>
                  <Wifi className="w-3 h-3 text-green-500" aria-hidden="true" />
                  <span className="text-green-500">Socket.IO Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-amber-500" aria-hidden="true" />
                  <span className="text-amber-500">Local Mode (Socket.IO unavailable)</span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950 transition-colors" aria-label="Call driver">
              <Phone className="w-4 h-4 text-olive-600" />
            </button>
            <button className="p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950 transition-colors" aria-label="Video call driver">
              <Video className="w-4 h-4 text-olive-600" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ height: 'calc(100% - 130px)' }} role="log" aria-label="Chat messages" aria-live="polite">
          {/* Connection status */}
          <div className="text-center">
            <span className="text-xs px-3 py-1 rounded-full bg-olive-50 dark:bg-olive-950 text-olive-500">
              {socketConnected ? '🔌 Connected via Socket.IO' : '💬 Chat active (local simulation)'}
            </span>
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.senderType === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                  msg.senderType === 'user'
                    ? 'bg-olive-600 text-white rounded-br-md'
                    : 'bg-olive-100 dark:bg-olive-900 rounded-bl-md'
                }`}
                style={msg.senderType !== 'user' ? { color: 'var(--fg)' } : undefined}
              >
                <p className="text-sm">{msg.message}</p>
                <p className={`text-xs mt-1 ${msg.senderType === 'user' ? 'text-white/60' : 'text-olive-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-olive-100 dark:bg-olive-900 rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1" aria-label="Driver is typing">
                  <span className="w-2 h-2 rounded-full bg-olive-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-olive-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-olive-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--card-border)' }}>
          <form onSubmit={sendMessage} className="flex items-center gap-2">
            <button type="button" className="p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950" aria-label="Emoji picker">
              <Smile className="w-5 h-5 text-olive-400" />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="input-base flex-1"
              aria-label="Chat message input"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 rounded-xl bg-olive-600 text-white disabled:opacity-50 hover:bg-olive-700 transition-colors"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
