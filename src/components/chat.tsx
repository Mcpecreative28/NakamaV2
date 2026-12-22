"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pencil, Reply, Send, SmilePlus, Trash2, X } from "lucide-react";
import { useI18n } from "@/components/locale-provider";
import { fmt } from "@/i18n";
import { getGuest, type Guest } from "@/lib/local";

interface Msg {
  id: string;
  room: string;
  authorId: string;
  author: string;
  body: string;
  replyTo?: { id: string; author: string; body: string };
  createdAt: number;
  editedAt?: number;
  deletedAt?: number;
  reactions: Record<string, string[]>;
  system?: boolean;
}

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];
const EDIT_WINDOW = 15 * 60 * 1000;

function loadMessages(room: string): Msg[] {
  try {
    const raw = window.localStorage.getItem(`nakama:chat:${room}`);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) return parsed as Msg[];
  } catch {}
  return [];
}

export function Chat({ room }: { room: string }) {
  const { dict, locale } = useI18n();
  const [guest, setGuest] = useState<Guest | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [editing, setEditing] = useState<Msg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tabs, setTabs] = useState<Set<string>>(new Set());
  const [reactFor, setReactFor] = useState<string | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const sendTimes = useRef<number[]>([]);

  useEffect(() => {
    const g = getGuest();
    setGuest(g);
    const stored = loadMessages(room);
    const sys: Msg = { id: "system", room, authorId: "system", author: "Nakama", body: "", createdAt: 0, reactions: {}, system: true };
    setMessages(stored.length ? stored : [sys]);
    setTabs(new Set([g.id]));

    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(`nakama:chat:${room}`);
    bcRef.current = bc;
    bc.onmessage = (ev: MessageEvent) => {
      const data = ev.data as { type?: string; msg?: Msg; tab?: string };
      if (data.type === "msg" && data.msg) {
        const incoming = data.msg;
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id)
            ? prev.map((m) => (m.id === incoming.id ? incoming : m))
            : [...prev, incoming].sort((a, b) => a.createdAt - b.createdAt)
        );
      }
      if (data.type === "presence" && data.tab) {
        const tab = data.tab;
        setTabs((prev) => new Set(prev).add(tab));
      }
    };
    bc.postMessage({ type: "presence", tab: g.id });
    const iv = window.setInterval(() => bc.postMessage({ type: "presence", tab: g.id }), 5000);
    return () => {
      window.clearInterval(iv);
      bc.close();
      bcRef.current = null;
    };
  }, [room]);

  useEffect(() => {
    if (!messages.length) return;
    try {
      window.localStorage.setItem(`nakama:chat:${room}`, JSON.stringify(messages.filter((m) => !m.system)));
    } catch {}
  }, [messages, room]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const broadcast = useCallback((msg: Msg) => {
    bcRef.current?.postMessage({ type: "msg", msg });
  }, []);

  function submit() {
    if (!guest) return;
    const body = draft.replace(/<[^>]*>/g, "").trim().slice(0, 1000);
    if (!body) return;
    const now = Date.now();
    sendTimes.current = sendTimes.current.filter((t) => now - t < 10000);
    if (sendTimes.current.length >= 5) {
      setError(dict.community.rateLimited);
      return;
    }
    sendTimes.current.push(now);

    if (editing) {
      const updated: Msg = { ...editing, body, editedAt: now };
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      broadcast(updated);
      setEditing(null);
    } else {
      const msg: Msg = {
        id: crypto.randomUUID(),
        room,
        authorId: guest.id,
        author: guest.name,
        body,
        replyTo: replyTo ? { id: replyTo.id, author: replyTo.author, body: replyTo.deletedAt ? "" : replyTo.body.slice(0, 140) } : undefined,
        createdAt: now,
        reactions: {}
      };
      setMessages((prev) => [...prev, msg]);
      broadcast(msg);
      setReplyTo(null);
    }
    setDraft("");
    setError(null);
  }

  function react(msg: Msg, emoji: string) {
    if (!guest) return;
    const list = msg.reactions[emoji] ?? [];
    const nextList = list.includes(guest.id) ? list.filter((x) => x !== guest.id) : [...list, guest.id];
    const next: Msg = { ...msg, reactions: { ...msg.reactions, [emoji]: nextList } };
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? next : m)));
    broadcast(next);
    setReactFor(null);
  }

  function remove(msg: Msg) {
    if (!guest || msg.authorId !== guest.id || Date.now() - msg.createdAt > EDIT_WINDOW) return;
    const next: Msg = { ...msg, body: "", deletedAt: Date.now() };
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? next : m)));
    broadcast(next);
  }

  function renderBody(body: string) {
    return body.split(/(@[a-zA-Z0-9_]+)/g).map((p, i) =>
      p.startsWith("@") ? (
        <span key={i} className="font-semibold text-accent-hover">
          {p}
        </span>
      ) : (
        <span key={i}>{p}</span>
      )
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-2 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          {dict.community.online}
        </span>
        <span>{tabs.size > 1 ? fmt(dict.community.tabs, { n: tabs.size }) : ""}</span>
      </div>

      <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3">
        {messages.map((m) => {
          const canModify = Boolean(guest && m.authorId === guest.id && !m.deletedAt && Date.now() - m.createdAt < EDIT_WINDOW);
          return (
            <div key={m.id} className="group relative flex gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent-hover">
                {m.system ? "N" : m.author.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span className="font-semibold text-primary">{m.system ? "Nakama" : m.author}</span>
                  <span>{new Date(m.createdAt).toLocaleTimeString(locale === "en" ? "en-US" : "id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
                  {m.editedAt && !m.deletedAt && <span>· {dict.community.edited}</span>}
                </div>
                {m.replyTo && (
                  <div className="mt-1 border-l-2 border-accent/50 pl-2 text-xs text-muted">
                    <span className="font-semibold">{m.replyTo.author}</span>: {m.replyTo.body}
                  </div>
                )}
                <p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {m.system ? (
                    <span className="italic text-muted">{dict.community.systemNotice}</span>
                  ) : m.deletedAt ? (
                    <span className="italic text-muted">{dict.community.deleted}</span>
                  ) : (
                    renderBody(m.body)
                  )}
                </p>
                {Object.entries(m.reactions).filter(([, ids]) => ids.length > 0).length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {Object.entries(m.reactions)
                      .filter(([, ids]) => ids.length > 0)
                      .map(([emoji, ids]) => (
                        <button
                          key={emoji}
                          onClick={() => react(m, emoji)}
                          className={`rounded-full border px-2 py-0.5 text-xs ${
                            guest && ids.includes(guest.id) ? "border-accent bg-accent/15 text-accent" : "border-border text-muted"
                          }`}
                        >
                          {emoji} {ids.length}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {!m.system && !m.deletedAt && (
                <div className="absolute right-0 top-0 hidden items-center gap-0.5 rounded-lg border border-border bg-elevated p-1 group-hover:flex">
                  <button onClick={() => setReactFor(reactFor === m.id ? null : m.id)} aria-label={dict.community.react} className="rounded p-1 text-muted hover:text-primary">
                    <SmilePlus size={14} />
                  </button>
                  <button onClick={() => { setReplyTo(m); setEditing(null); }} aria-label={dict.common.reply} className="rounded p-1 text-muted hover:text-primary">
                    <Reply size={14} />
                  </button>
                  {canModify && (
                    <>
                      <button onClick={() => { setEditing(m); setDraft(m.body); setReplyTo(null); }} aria-label={dict.common.edit} className="rounded p-1 text-muted hover:text-primary">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => remove(m)} aria-label={dict.common.delete} className="rounded p-1 text-muted hover:text-danger">
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              )}

              {reactFor === m.id && (
                <div className="absolute right-0 top-7 z-10 flex gap-1 rounded-lg border border-border bg-elevated p-1">
                  {EMOJIS.map((emoji) => (
                    <button key={emoji} onClick={() => react(m, emoji)} className="rounded p-1 text-base hover:bg-surface">
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border p-3">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-elevated px-2 py-1 text-xs text-muted">
            <span className="truncate">{fmt(dict.community.replyTo, { name: replyTo.author })}</span>
            <button onClick={() => setReplyTo(null)} aria-label={dict.community.cancelReply}>
              <X size={12} />
            </button>
          </div>
        )}
        {editing && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-elevated px-2 py-1 text-xs text-muted">
            <span>{dict.common.edit}</span>
            <button onClick={() => { setEditing(null); setDraft(""); }} aria-label={dict.common.cancel}>
              <X size={12} />
            </button>
          </div>
        )}
        {error && <p className="mb-2 text-xs text-danger">{error}</p>}
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder={dict.community.placeholder}
            className="field max-h-32 min-h-[40px] flex-1 resize-y"
            aria-label={dict.community.placeholder}
          />
          <button onClick={submit} className="btn-primary h-10 px-3" aria-label={dict.community.send}>
            <Send size={16} />
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted">{dict.community.guestNote}</p>
      </div>
    </div>
  );
}
