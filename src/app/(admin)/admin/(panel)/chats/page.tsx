'use client';

import { ArrowLeft, MessageCircle, Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { getSupabaseBrowser } from '@/lib/supabase/client';
import type { Conversation, Message } from '@/lib/types';
import { formatDate, formatTime } from '@/lib/utils';

export default function ChatsPage() {
  const supabase = getSupabaseBrowser();
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<string | null>(null);
  activeRef.current = activeId;

  async function loadConvs() {
    const { data } = await supabase.from('conversations').select('*').order('last_message_at', { ascending: false }).limit(200);
    setConvs((data as Conversation[]) ?? []);
  }

  // Сүйлөшүүлөр тизмеси + түз эфир
  useEffect(() => {
    loadConvs();
    const channel = supabase
      .channel('admin-chats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => loadConvs())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload: { new: Message }) => {
        const msg = payload.new;
        if (msg.conversation_id === activeRef.current) {
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          if (msg.sender === 'visitor') supabase.rpc('mark_conversation_read', { conv: msg.conversation_id });
        } else if (msg.sender === 'visitor') {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Жаңы билдирүү', { body: msg.body.slice(0, 100) });
          }
        }
      })
      .subscribe();
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Тандалган чаттын билдирүүлөрү
  useEffect(() => {
    if (!activeId) return;
    setMessages([]);
    supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', activeId)
      .order('created_at')
      .then(({ data }: { data: Message[] | null }) => setMessages(data ?? []));
    supabase.rpc('mark_conversation_read', { conv: activeId }).then(() => loadConvs());
  }, [activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  async function send(e?: { preventDefault: () => void }) {
    e?.preventDefault();
    if (!activeId || !text.trim()) return;
    const body = text.trim().slice(0, 2000);
    setText('');
    const { data } = await supabase.from('messages').insert({ conversation_id: activeId, sender: 'admin', body }).select().single();
    if (data) setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data as Message]));
  }

  async function removeConv(id: string) {
    if (!confirm('Бул сүйлөшүүнү биротоло өчүрөсүзбү?')) return;
    await supabase.from('conversations').delete().eq('id', id);
    setActiveId(null);
    loadConvs();
  }

  const active = convs.find((c) => c.id === activeId);

  return (
    <div className="-m-4 flex h-[calc(100vh-56px)] overflow-hidden border-line bg-white lg:-m-8 lg:h-screen">
      {/* Тизме */}
      <div className={`w-full shrink-0 flex-col border-r border-line md:flex md:w-[340px] ${activeId ? 'hidden' : 'flex'}`}>
        <div className="border-b border-line p-4">
          <h1 className="text-xl font-bold">Чаттар</h1>
          <p className="text-sm text-muted">Сатып алуучулардын суроолору</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convs.length === 0 && (
            <div className="p-8 text-center text-muted">
              <MessageCircle className="mx-auto mb-2 text-slate-300" size={36} />
              Азырынча билдирүү жок
            </div>
          )}
          {convs.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left transition ${c.id === activeId ? 'bg-accent-soft' : 'hover:bg-soft'}`}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink font-semibold text-white">
                {(c.visitor_name || '?').charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold">{c.visitor_name || 'Конок'}</span>
                  <span className="shrink-0 text-xs text-muted">{formatTime(c.last_message_at)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm text-muted">{c.last_message}</span>
                  {c.unread_admin > 0 && <span className="ml-auto shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">{c.unread_admin}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Сүйлөшүү */}
      <div className={`min-w-0 flex-1 flex-col ${activeId ? 'flex' : 'hidden md:flex'}`}>
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <button className="md:hidden" onClick={() => setActiveId(null)} aria-label="Back"><ArrowLeft size={22} /></button>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-semibold text-white">{(active.visitor_name || '?').charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{active.visitor_name || 'Конок'}</div>
                <div className="text-xs text-muted">Башталган: {formatDate(active.created_at, 'ru')}</div>
              </div>
              <button onClick={() => removeConv(active.id)} className="p-2 text-muted hover:text-red-600" aria-label="Delete"><Trash2 size={18} /></button>
            </div>
            <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-[#efeae2] p-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[15px] shadow-sm ${m.sender === 'admin' ? 'rounded-tr-sm bg-[#d9fdd3]' : 'rounded-tl-sm bg-white'}`}>
                    {m.body}
                    <div className="mt-0.5 text-right text-[11px] text-slate-500">{formatTime(m.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder="Жооп жазыңыз… (Enter — жөнөтүү)"
                className="max-h-32 min-h-[46px] flex-1 resize-none rounded-xl border border-line px-4 py-3 text-[15px] outline-none focus:border-accent"
              />
              <button type="submit" disabled={!text.trim()} className="grid h-[46px] w-[46px] place-items-center rounded-full bg-accent text-white disabled:opacity-50" aria-label="Send">
                <Send size={19} />
              </button>
            </form>
          </>
        ) : (
          <div className="grid flex-1 place-items-center bg-soft text-muted">Сол жактан сүйлөшүүнү тандаңыз</div>
        )}
      </div>
    </div>
  );
}
