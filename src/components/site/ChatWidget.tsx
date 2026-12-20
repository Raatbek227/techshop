'use client';

import { MessageCircle, Send, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Dict } from '@/lib/i18n';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Message } from '@/lib/types';
import { formatTime, whatsappLink } from '@/lib/utils';

const STORAGE_KEY = 'ts_conversation';

interface ProductContext {
  productId?: string;
  productName?: string;
}

export default function ChatWidget({ t, shopName, whatsapp }: { t: Dict; shopName: string; whatsapp?: string }) {
  const supabase = getSupabaseBrowser();
  const [open, setOpen] = useState(false);
  const [convId, setConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [unread, setUnread] = useState(0);
  const [product, setProduct] = useState<ProductContext | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Мурунку сүйлөшүүнү калыбына келтирүү
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved) setConvId(saved);
  }, []);

  // Товардын барагынан "Сатуучуга жазуу" басылганда
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<ProductContext | undefined>).detail;
      if (detail?.productName) setProduct(detail);
      setOpen(true);
    };
    window.addEventListener('open-chat', handler);
    return () => window.removeEventListener('open-chat', handler);
  }, []);

  const markRead = useCallback(
    async (id: string) => {
      setUnread(0);
      await supabase.rpc('mark_conversation_read', { conv: id });
    },
    [supabase],
  );

  // Билдирүүлөрдү жүктөө жана түз эфирге жазылуу
  useEffect(() => {
    if (!convId) return;
    let active = true;

    (async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        // Сессия жоголгон — эски сүйлөшүүнү окуй албайбыз, жаңысын баштайбыз
        localStorage.removeItem(STORAGE_KEY);
        if (active) setConvId(null);
        return;
      }
      const { data, error: loadError } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', convId)
        .order('created_at');
      if (!active) return;
      if (loadError) {
        setError(true);
        return;
      }
      setMessages((data as Message[]) ?? []);
      const { data: conv } = await supabase.from('conversations').select('unread_visitor').eq('id', convId).maybeSingle();
      if (active && conv) setUnread(conv.unread_visitor ?? 0);
    })();

    const channel = supabase
      .channel(`chat-${convId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
        (payload: { new: Message }) => {
          const msg = payload.new;
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          if (msg.sender === 'admin' && !openRef.current) setUnread((n) => n + 1);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [convId, supabase]);

  useEffect(() => {
    if (open && convId) markRead(convId);
  }, [open, convId, messages.length, markRead]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  async function ensureSession() {
    const { data } = await supabase.auth.getSession();
    if (data.session) return true;
    const { error: authError } = await supabase.auth.signInAnonymously();
    return !authError;
  }

  async function sendMessage(conversationId: string, body: string) {
    const { data, error: sendError } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, sender: 'visitor', body })
      .select()
      .single();
    if (sendError) throw sendError;
    setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data as Message]));
  }

  async function startChat(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setBusy(true);
    setError(false);
    try {
      if (!(await ensureSession())) throw new Error('auth');
      const { data, error: convError } = await supabase
        .from('conversations')
        .insert({ visitor_name: name.trim().slice(0, 100), product_id: product?.productId ?? null })
        .select('id')
        .single();
      if (convError) throw convError;
      localStorage.setItem(STORAGE_KEY, data.id);
      const first = product?.productName ? `${t.chat_about_product} ${product.productName}\n\n${text.trim()}` : text.trim();
      await sendMessage(data.id, first.slice(0, 2000));
      setConvId(data.id);
      setText('');
      setProduct(null);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function onSend(e?: { preventDefault: () => void }) {
    e?.preventDefault();
    if (!convId || !text.trim()) return;
    const body = product?.productName ? `${t.chat_about_product} ${product.productName}\n\n${text.trim()}` : text.trim();
    setText('');
    setProduct(null);
    try {
      await sendMessage(convId, body.slice(0, 2000));
    } catch {
      setError(true);
    }
  }

  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-24 z-50 flex max-h-[min(620px,calc(100vh-120px))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[380px]">
          <div className="flex items-center gap-3 bg-ink px-4 py-3.5 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent font-bold">{shopName.charAt(0)}</span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{t.chat_title}</div>
              <div className="truncate text-xs text-slate-400">{t.chat_subtitle}</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1.5 hover:bg-white/10">
              <X size={20} />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-[#efeae2] p-4">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[14px] shadow-sm">{t.chat_intro}</div>
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'visitor' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[14px] shadow-sm ${
                    m.sender === 'visitor' ? 'rounded-tr-sm bg-[#d9fdd3]' : 'rounded-tl-sm bg-white'
                  }`}
                >
                  {m.body}
                  <div className="mt-0.5 text-right text-[11px] text-slate-500">{formatTime(m.created_at)}</div>
                </div>
              </div>
            ))}
          </div>

          {product?.productName && (
            <div className="flex items-center gap-2 border-t border-line bg-accent-soft px-4 py-2 text-xs text-accent">
              <span className="truncate">
                {t.chat_about_product} <b>{product.productName}</b>
              </span>
              <button type="button" onClick={() => setProduct(null)} className="ml-auto shrink-0" aria-label="Remove">
                <X size={14} />
              </button>
            </div>
          )}

          {error && (
            <div className="border-t border-line bg-red-50 px-4 py-2 text-xs text-red-700">
              {t.chat_error}{' '}
              {whatsapp && (
                <a className="font-semibold underline" href={whatsappLink(whatsapp, t.wa_hello)} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              )}
            </div>
          )}

          {convId ? (
            <form onSubmit={onSend} className="flex items-end gap-2 border-t border-line p-3">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    onSend(e);
                  }
                }}
                rows={1}
                maxLength={2000}
                placeholder={t.chat_placeholder}
                className="max-h-28 min-h-[44px] flex-1 resize-none rounded-xl border border-line px-3.5 py-2.5 text-[14px] outline-none focus:border-accent"
              />
              <button type="submit" disabled={!text.trim()} className="grid h-11 w-11 place-items-center rounded-full bg-accent text-white disabled:opacity-50" aria-label="Send">
                <Send size={18} />
              </button>
            </form>
          ) : (
            <form onSubmit={startChat} className="grid gap-2 border-t border-line p-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.chat_name_prompt} maxLength={100} required className="input h-11" />
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.chat_placeholder} maxLength={1800} required rows={2} className="textarea min-h-[70px]" />
              <button type="submit" disabled={busy} className="btn-primary h-11">
                {busy ? t.sending : t.chat_start}
              </button>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={t.chat_open}
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-[0_10px_30px_rgba(37,99,235,0.45)] transition hover:scale-105"
      >
        {open ? <X size={24} /> : <MessageCircle size={26} />}
        {!open && unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-red-500 px-1.5 text-xs font-bold">{unread}</span>
        )}
      </button>
    </>
  );
}
