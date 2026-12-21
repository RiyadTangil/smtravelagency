'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSite } from '@/context/SiteContext';

export function ChatAssistant() {
  const { agency, messages, locale } = useSite();
  const cMsg = messages.chat || messages.assistant || {};

  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content:
        cMsg.greeting ||
        'Assalamu Alaikum! Ask me anything about our Nepal, Kashmir, Umrah, Thailand or Malaysia tours, prices, dates or visas.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const nextHist = [...history, { role: 'user' as const, content: trimmed }];
    setHistory(nextHist);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/v1/public/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale, messages: nextHist.slice(-10) }),
      });
      const json = await res.json().catch(() => null);
      const reply =
        res.ok && json?.data?.reply
          ? json.data.reply
          : cMsg.error || 'Sorry, I could not reply just now. Please message us on WhatsApp.';
      setHistory((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setHistory((prev) => [
        ...prev,
        { role: 'assistant', content: cMsg.error || 'Please message us on WhatsApp.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions: string[] = cMsg.suggestions || [];

  return (
    <div className="fixed bottom-fluid-12-18 left-fluid-10-18 z-55 print:hidden">
      {open ? (
        <div
          role="dialog"
          aria-label={cMsg.title || `${agency.brandName} Assistant`}
          className="flex h-[min(32rem,calc(100vh-2rem))] w-[min(23rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-20 border border-hairline bg-white text-ink-deep shadow-modal"
          data-testid="chat-panel"
        >
          <div className="flex items-center justify-between gap-2 bg-linear-135/srgb from-blue-deep to-blue px-4 py-3 text-white">
            <div className="min-w-0">
              <strong className="block truncate font-display text-15 font-bold">
                {cMsg.title || `${agency.brandName} Travel Assistant`}
              </strong>
              <span className="block truncate text-11.5 text-white/80">
                {cMsg.subtitle || 'Instant answers on packages, dates & visas'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-15 text-white hover:bg-white/25"
            >
              ✕
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-paper-soft px-3.5 py-3 text-13.5 leading-1.55"
          >
            {history.map((m, idx) => (
              <div
                key={idx}
                className={
                  m.role === 'user'
                    ? 'max-w-[85%] self-end rounded-16 rounded-br-4 bg-blue px-3.5 py-2 text-white'
                    : 'max-w-[88%] self-start rounded-16 rounded-bl-4 border border-hairline bg-white px-3.5 py-2 text-ink-deep'
                }
              >
                <p className="m-0 whitespace-pre-wrap">{m.content}</p>
              </div>
            ))}
            {loading && (
              <div className="self-start rounded-16 border border-hairline bg-white px-3.5 py-2 text-12.5 text-muted">
                {cMsg.thinking || 'Thinking…'}
              </div>
            )}
            {history.length === 1 && suggestions.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="cursor-pointer rounded-pill border border-blue/30 bg-white px-3 py-1 text-left text-12 text-blue hover:bg-blue-tint"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-hairline bg-white p-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={cMsg.placeholder || 'Type your question…'}
                maxLength={600}
                className="min-w-0 flex-1 rounded-pill border border-input bg-paper-soft px-3.5 py-2 text-13.5 text-ink-deep focus:border-blue focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="cursor-pointer rounded-pill border-0 bg-orange-deep px-3.5 py-2 font-sans text-13 font-semibold text-white hover:bg-orange-bright disabled:opacity-50"
              >
                {cMsg.send || 'Send'}
              </button>
            </form>
            <a
              href={`https://wa.me/${agency.whatsappDigits}`}
              target="_blank"
              rel="noreferrer"
              className="mt-1.5 block text-center text-11.5 text-muted hover:text-blue"
            >
              {cMsg.whatsappHandoff || 'Prefer a human? Continue on WhatsApp'} →
            </a>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={cMsg.trigger || 'Ask AI assistant'}
          data-testid="chat-trigger"
          className="flex h-12 cursor-pointer items-center gap-2 rounded-pill border-0 bg-linear-135/srgb from-blue to-blue-deep px-4.5 font-sans text-14 font-semibold text-white shadow-chat transition hover:scale-103"
        >
          <span aria-hidden="true" className="text-16">✦</span>
          <span>{cMsg.trigger || 'Ask AI assistant'}</span>
        </button>
      )}
    </div>
  );
}
