"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Sparkles, ChevronRight, MapPin, Activity, UserCheck, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type ChatLink = { id: string; label: string; subtitle?: string; route: string };
type ChatSection = { title: string; items: string[] };
type ChatLocation = { latitude: number; longitude: number };

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: ChatLink[];
  structured?: ChatSection[];
  isError?: boolean;
}

const BOT_IMAGE = "https://res.cloudinary.com/daud2uqqf/image/upload/v1775915480/logobot_k3d6xa.gif";

const SUGGESTIONS = [
  { label: "Top Players", icon: <UserCheck className="w-4 h-4" /> },
  { label: "Nearby Stadiums", icon: <MapPin className="w-4 h-4" /> },
  { label: "Upcoming Matches", icon: <Activity className="w-4 h-4" /> },
  { label: "All Sports", icon: <Trophy className="w-4 h-4" /> },
];

// Only messages about "near me" style questions need the visitor's location
const LOCATION_PATTERN = /near|nearest|nearby|closest|around me|pass mein|nazdik/i;

function requestLocation(): Promise<ChatLocation | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  });
}

function LinkCard({ link }: { link: ChatLink }) {
  const className =
    "flex items-center justify-between p-3 rounded-xl bg-[var(--chat-red-light)] border border-[var(--chat-red-border)] hover:bg-[var(--chat-red)] hover:text-white transition-all group/link";
  const body = (
    <>
      <div className="flex flex-col">
        <span className="text-xs font-bold uppercase tracking-wider">{link.label}</span>
        {link.subtitle && <span className="text-[10px] opacity-70 italic">{link.subtitle}</span>}
      </div>
      <ChevronRight className="w-4 h-4 shrink-0 group-hover/link:translate-x-1 transition-transform" />
    </>
  );

  return link.route.startsWith("http") ? (
    <a href={link.route} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={link.route} className={className}>
      {body}
    </Link>
  );
}

export default function AIChatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Namaste! I'm InStadium AI. Ask me about stadiums, players, sports or upcoming matches, in English or Hindi.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const locationRef = useRef<ChatLocation | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    setMessages((prev) => [...prev, { id: `${Date.now()}-user`, role: "user", content: text }]);
    setInput("");
    setIsLoading(true);

    try {
      if (!locationRef.current && LOCATION_PATTERN.test(text)) {
        locationRef.current = await requestLocation();
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, location: locationRef.current }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? `Request failed (${response.status})`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content: data.reply,
          links: data.links,
          structured: data.structured,
        },
      ]);
    } catch (error) {
      console.error("Chat request failed:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-error`,
          role: "assistant",
          content: "Sorry, I couldn't reach the assistant just now. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // The full-screen 3D venue guide has its own controls in that corner
  if (pathname?.endsWith("/3d")) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-montserrat">
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          aria-label="Open InStadium AI chat"
          className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-500 overflow-hidden bg-[var(--chat-red)] text-white"
        >
          <Image src={BOT_IMAGE} alt="" fill className="object-cover" unoptimized />
        </motion.button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-2 right-0 w-[min(400px,calc(100vw-3rem))] h-[min(600px,calc(100dvh-6rem))] rounded-3xl overflow-hidden shadow-2xl flex flex-col chat-panel"
          >
            {/* Header */}
            <div className="p-4 chat-header flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center overflow-hidden relative">
                  <Image src={BOT_IMAGE} alt="" fill className="object-cover" unoptimized />
                </div>
                <h3 className="font-playfair font-bold text-lg leading-tight">InStadium AI</h3>
              </div>
              <motion.button
                onClick={() => setIsOpen(false)}
                whileHover={{ rotate: 90, scale: 1.1 }}
                aria-label="Close chat"
                className="absolute top-4 right-4 z-20 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-xl text-white transition-all border border-white/20"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-2`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-lg bg-[var(--chat-red)] flex-shrink-0 overflow-hidden relative border border-white/20 shadow-sm mb-1">
                      <Image src={BOT_IMAGE} alt="" fill className="object-cover" unoptimized />
                    </div>
                  )}
                  <div className={`max-w-[85%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"} p-4 shadow-sm`}>
                    <p className={`text-sm leading-relaxed ${msg.isError ? "text-[var(--chat-red)]" : ""}`}>{msg.content}</p>

                    {msg.structured && msg.structured.length > 0 && (
                      <div className="mt-3 space-y-3">
                        {msg.structured.map((section, idx) => (
                          <div key={idx}>
                            <p className="text-[10px] font-bold uppercase tracking-wider opacity-70 mb-1">{section.title}</p>
                            <ul className="list-disc pl-4 space-y-0.5 text-xs leading-relaxed">
                              {section.items.map((item, itemIdx) => (
                                <li key={itemIdx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.links && msg.links.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {msg.links.map((link, idx) => (
                          <motion.div
                            key={link.id ?? idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <LinkCard link={link} />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="chat-bubble-assistant p-4 flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[var(--chat-red)] rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-[var(--chat-red)] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[var(--chat-red)] rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 flex gap-2 flex-wrap bg-white/30 backdrop-blur-sm border-t border-[var(--chat-red-border)]">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleSend(s.label)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase bg-white border border-[var(--chat-red-border)] text-[var(--chat-red)] hover:bg-[var(--chat-red)] hover:text-white transition-all"
                  >
                    {s.icon}
                    {s.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-[var(--chat-red-border)]">
              <div className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask about stadiums, players..."
                  aria-label="Message InStadium AI"
                  className="flex-1 bg-[var(--chat-blush)] border border-[var(--chat-red-border)] rounded-2xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--chat-red-light)] placeholder:text-muted-foreground"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="absolute right-2 p-2 rounded-xl bg-[var(--chat-red)] text-white disabled:opacity-50 disabled:grayscale transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-900/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-2 text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-[var(--chat-rose)]" />
                Powered by Sarvam AI for multilingual support
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
