import React, { useRef, useState } from 'react';
import { Bot, Loader2, MessageCircle, Phone, Send, Sparkles, X } from 'lucide-react';
import type { PageDocument } from '@landing-studio/core';
import { saasApi } from '../lib/api';

interface AiChatbotOverlayProps {
  doc: PageDocument;
  onLeadCaptured: (data: Record<string, string>) => Promise<void> | void;
}

export const AiChatbotOverlay: React.FC<AiChatbotOverlayProps> = ({ doc, onLeadCaptured }) => {
  const cfg = doc.settings?.aiChatbot;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>(() => [
    {
      role: 'assistant',
      content:
        cfg?.welcomeMessage ||
        'Xin chào! Mình là trợ lý AI 24/7. Bạn cần tư vấn về giá ưu đãi, thông tin chi tiết hay đặt hàng?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickPhone, setQuickPhone] = useState('');
  const [phoneSent, setPhoneSent] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  if (!cfg?.enabled) return null;

  const accent = cfg.primaryColor || doc.theme.primaryColor || '#6366f1';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const nextHistory = [...messages, { role: 'user' as const, content: text }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    try {
      const res = await saasApi.sendChatbotMessage(doc.slug, {
        message: text,
        history: nextHistory,
        botName: cfg.botName,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Xin lỗi, kết nối AI tạm gián đoạn. Bạn hãy để lại SĐT ngay bên dưới để chuyên viên gọi tư vấn ngay nhé!',
        },
      ]);
    } finally {
      setLoading(false);
      window.setTimeout(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
      }, 60);
    }
  };

  const handleQuickPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPhone.trim()) return;
    await onLeadCaptured({
      source: 'AI Chatbot 24/7',
      phone: quickPhone.trim(),
      lastQuestion: messages.filter((m) => m.role === 'user').slice(-1)[0]?.content || 'Cần tư vấn',
    });
    setPhoneSent(true);
    setQuickPhone('');
  };

  return (
    <div data-ls-badge="true" className="fixed right-5 bottom-20 z-50">
      {open ? (
        <div className="flex h-[480px] w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          {/* Header */}
          <div
            style={{ backgroundColor: accent }}
            className="flex items-center justify-between px-4 py-3 text-white"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold">{cfg.botName || 'Trợ Lý AI 24/7'}</div>
                <div className="text-[10px] opacity-85">● Trực tuyến — Trả lời trong 2 giây</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  style={m.role === 'user' ? { backgroundColor: accent } : undefined}
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-br-sm text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> AI đang soạn câu trả lời...
              </div>
            )}
          </div>

          {/* Quick Phone Lead Capture inside Chat */}
          <div className="border-t border-slate-200 bg-indigo-50/70 px-3 py-2">
            {phoneSent ? (
              <div className="text-center text-[11px] font-bold text-emerald-700">
                ✓ Đã nhận SĐT! Chuyên viên sẽ gọi tư vấn ngay.
              </div>
            ) : (
              <form onSubmit={handleQuickPhone} className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <input
                  type="tel"
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  placeholder="Để lại SĐT nhận báo giá ưu đãi..."
                  className="flex-1 bg-transparent text-[11px] text-slate-900 outline-none placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="rounded-md bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-indigo-500"
                >
                  Gửi SĐT
                </button>
              </form>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về giá, bảo hành, giao hàng..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{ backgroundColor: accent }}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-white transition hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{ backgroundColor: accent }}
          className="group flex items-center gap-2 rounded-full px-4 py-3 text-xs font-extrabold text-white shadow-2xl transition hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{cfg.botName || 'Tư vấn AI 24/7'}</span>
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        </button>
      )}
    </div>
  );
};
