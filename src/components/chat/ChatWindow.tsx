"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import {
  Send,
  ShieldAlert,
  Crown,
  Loader2,
  Sparkles,
  Lock,
} from "lucide-react";
import { db } from "@/lib/firebase/client";
import { cn } from "@/lib/utils";
import { SynastryBanner } from "./SynastryBanner";
import type { ChatMatch, ChatMessage } from "@/types";

interface ChatWindowProps {
  match: ChatMatch;
  currentUid: string;
  isPremium: boolean;
  getIdToken: () => Promise<string | null>;
}

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ChatWindow({
  match,
  currentUid,
  isPremium,
  getIdToken,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [dlpWarning, setDlpWarning] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!match.id) return;
    let active = true;
    setMessages([]);
    setLoadingMessages(true);
    setDlpWarning(null);
    setSendError(null);

    const loadFallbackMessages = async () => {
      try {
        const token = await getIdToken();
        if (!token || !active) return;
        const res = await fetch(
          `/api/chat/messages?matchId=${encodeURIComponent(match.id!)}`,
          {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );
        const data = (await res.json()) as {
          ok: boolean;
          messages?: ChatMessage[];
          error?: string;
        };
        if (active && res.ok && data.ok && Array.isArray(data.messages)) {
          setMessages(data.messages);
          setSendError(null);
        } else if (active) {
          setSendError(
            data.error || "Não foi possível carregar o histórico da conversa."
          );
        }
      } catch {
        if (active) {
          setSendError("Não foi possível sincronizar o chat no momento.");
        }
      } finally {
        if (active) setLoadingMessages(false);
      }
    };

    const messagesRef = collection(db, "matches", match.id, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (!active) return;
        const list: ChatMessage[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<ChatMessage, "id">),
        }));
        setMessages(list);
        setLoadingMessages(false);
      },
      (err) => {
        console.warn("Listener Firestore indisponível, usando fallback API:", err);
        void loadFallbackMessages();
      }
    );

    return () => {
      active = false;
      unsub();
    };
  }, [match.id, getIdToken]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function sendMessage(text: string, isIcebreaker = false) {
    if (!match.id || !text.trim() || sending) return;

    setSending(true);
    setDlpWarning(null);
    setSendError(null);

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error("Sessão expirada. Faça login novamente.");
      }

      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          matchId: match.id,
          text: text.trim(),
          isIcebreaker,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        blockedByDlp?: boolean;
        error?: string;
        message?: ChatMessage;
      };

      if (res.status === 403 && data.blockedByDlp) {
        setDlpWarning(
          data.error ||
            "Contatos externos (telefone, e-mail, @redes sociais ou links) são exclusivos para membros Premium."
        );
        return;
      }

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Não foi possível enviar a mensagem.");
      }

      if (data.message) {
        const sentMsg = data.message;
        setMessages((prev) =>
          prev.some((m) => m.id === sentMsg.id) ? prev : [...prev, sentMsg]
        );
      }

      if (!isIcebreaker) {
        setInputText("");
      }
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Erro ao enviar mensagem."
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(inputText, false);
  }

  return (
    <div className="flex flex-col h-full min-h-[540px] rounded-2xl border border-[#23273D] bg-[#12141F] overflow-hidden">
      <SynastryBanner
        match={match}
        currentUid={currentUid}
        sendingIcebreaker={sending}
        onSendIcebreaker={(prompt) => void sendMessage(prompt, true)}
      />

      {/* Área de mensagens */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#090A0F]/60">
        {loadingMessages ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-400 py-12">
            <Loader2 className="w-5 h-5 animate-spin text-[#D4AF37]" />
            <span className="text-xs">Sincronizando mensagens...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2 py-12 px-4">
            <div className="w-10 h-10 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37]">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="font-serif text-sm text-zinc-200">
              Conexão alinhada pelos astros
            </p>
            <p className="text-xs text-zinc-400 max-w-sm">
              Escolha um dos quebra-gelos acima para iniciar a conversa em 1
              clique ou escreva sua mensagem abaixo.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUid;
            return (
              <div
                key={msg.id || `${msg.senderId}-${msg.createdAt}`}
                className={cn(
                  "flex flex-col max-w-[80%]",
                  isMine ? "ml-auto items-end" : "mr-auto items-start"
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed border",
                    isMine
                      ? "bg-[#6366F1]/20 border-[#6366F1]/50 text-zinc-100 rounded-br-sm"
                      : "bg-[#12141F] border-[#23273D] text-zinc-200 rounded-bl-sm"
                  )}
                >
                  {msg.isIcebreaker && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#D4AF37] font-semibold mb-1">
                      <Sparkles className="w-3 h-3" />
                      Quebra-gelo Astral
                    </span>
                  )}
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
                <span className="mt-1 font-mono text-[10px] text-zinc-500">
                  {formatMessageTime(msg.createdAt)}
                </span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Aviso DLP amigável para usuários Free */}
      {dlpWarning && (
        <div className="mx-4 mt-3 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-200 leading-relaxed">
              <p className="font-semibold text-[#D4AF37]">
                Contato externo bloqueado no plano Gratuito
              </p>
              <p className="text-zinc-300 mt-0.5">{dlpWarning}</p>
            </div>
          </div>
          <Link
            href="/assinatura"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#090A0F] hover:bg-[#e3be46] transition"
          >
            <Crown className="w-3.5 h-3.5" />
            Liberar Premium
          </Link>
        </div>
      )}

      {sendError && (
        <div className="mx-4 mt-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {sendError}
        </div>
      )}

      {/* Formulário de envio */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-[#23273D] bg-[#12141F] flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            isPremium
              ? "Escreva sua mensagem livremente..."
              : "Converse pelo Portal (contatos externos bloqueados no Free)..."
          }
          maxLength={1200}
          className="flex-1 rounded-xl border border-[#23273D] bg-[#090A0F] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1]"
        />

        {!isPremium && (
          <span
            title="Proteção DLP ativa no plano Free"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#23273D] bg-[#090A0F] px-2 py-2 text-[11px] text-zinc-400"
          >
            <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
            DLP
          </span>
        )}

        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6366F1] hover:bg-[#5558e6] disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-white transition"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">Enviar</span>
        </button>
      </form>
    </div>
  );
}
