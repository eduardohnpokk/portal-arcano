"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signInWithPopup } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import {
  Sparkles,
  Compass,
  Hash,
  Droplets,
  MessageCircle,
  ArrowRight,
  Loader2,
  Star,
  ShieldCheck,
} from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase/client";
import type { UserDocument } from "@/types";

const PILLARS = [
  {
    icon: Compass,
    title: "Astrologia de Precisão",
    description:
      "Mapa natal completo, efemérides reais e trânsitos diários calculados ao segundo.",
    accent: "text-[#A5B4FC] border-[#6366F1]/40 bg-[#6366F1]/10",
  },
  {
    icon: Hash,
    title: "Numerologia & Arcanos",
    description:
      "Tabelas cabalística e pitagórica, Triângulo Invertido, Arcano Pessoal e Anual.",
    accent: "text-[#D4AF37] border-[#D4AF37]/40 bg-[#D4AF37]/10",
  },
  {
    icon: Sparkles,
    title: "Oráculos Sagrados",
    description:
      "Runas Elder Futhark, I Ching, Baralho Cigano e Jogo de Búzios com sorteio criptográfico.",
    accent: "text-[#D4AF37] border-[#D4AF37]/40 bg-[#D4AF37]/10",
  },
  {
    icon: Droplets,
    title: "Banhos & Rituais Lunares",
    description:
      "Prescrições botânicas com filtro de segurança e práticas guiadas por hora planetária.",
    accent: "text-[#10B981] border-[#10B981]/40 bg-[#10B981]/10",
  },
  {
    icon: MessageCircle,
    title: "Chat de Sinastria",
    description:
      "Conexões calculadas por planetas pessoais, numerologia e Arcano da Relação.",
    accent: "text-[#A5B4FC] border-[#6366F1]/40 bg-[#6366F1]/10",
  },
  {
    icon: Star,
    title: "Almanaque Executivo",
    description:
      "Sua bússola diária consolidando trânsitos, Dia Pessoal, rituais e oráculos.",
    accent: "text-[#10B981] border-[#10B981]/40 bg-[#10B981]/10",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resolveDestinationAndRedirect(uid: string) {
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = snap.data() as Partial<UserDocument>;
        if (data.profile?.birthDate && data.profile?.fullNameBirth) {
          router.replace("/dashboard");
          return;
        }
      }
      router.replace("/onboarding");
    } catch {
      router.replace("/onboarding");
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await resolveDestinationAndRedirect(user.uid);
        return;
      }
      setCheckingAuth(false);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGoogleEnter() {
    setError(null);
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await resolveDestinationAndRedirect(cred.user.uid);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível entrar com o Google."
      );
      setSigningIn(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-[#090A0F] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border border-[#D4AF37]/40 bg-[#12141F] flex items-center justify-center text-[#D4AF37]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="font-serif text-xs tracking-widest uppercase text-[#D4AF37]/90">
          Despertando Portal Arcano...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090A0F] text-zinc-100 relative overflow-hidden flex flex-col">
      {/* Glows Alquimia Noturna */}
      <div className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[680px] h-[680px] rounded-full bg-[#6366F1]/12 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-[480px] h-[480px] rounded-full bg-[#D4AF37]/10 blur-[140px]" />

      {/* Topbar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full border border-[#D4AF37]/50 bg-[#12141F] flex items-center justify-center text-[#D4AF37]">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-serif text-lg font-semibold tracking-wider text-[#D4AF37]">
            Portal Arcano
          </span>
        </div>

        <Link
          href="/login"
          className="rounded-xl border border-[#23273D] bg-[#12141F] hover:border-[#D4AF37]/50 px-4 py-2 text-xs font-medium text-zinc-200 transition"
        >
          Entrar com E-mail
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl w-full mx-auto px-6 pt-10 pb-16 flex-1 flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#12141F] px-3.5 py-1 text-[11px] font-mono uppercase tracking-widest text-[#D4AF37] mb-6">
          <ShieldCheck className="w-3.5 h-3.5" />
          Efemérides Reais • Numerologia Cabalística • Oráculos
        </span>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-100 max-w-3xl leading-tight">
          Seu Almanaque de{" "}
          <span className="text-[#D4AF37]">Astrologia, Oráculos</span> e
          Alquimia Pessoal
        </h1>

        <p className="mt-5 text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
          Cálculos astronômicos de alta precisão, numerologia em PT-BR, tiragens
          oraculares com sorteio criptográfico, rituais lunares e chat de
          sinastria em um só santuário digital.
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleGoogleEnter}
            disabled={signingIn}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#e3be46] disabled:opacity-60 px-6 py-3.5 text-sm font-semibold text-[#090A0F] shadow-[0_0_24px_rgba(212,175,55,0.25)] transition"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Entrar com Google
          </button>

          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#23273D] bg-[#12141F] hover:border-[#6366F1]/60 px-6 py-3.5 text-sm font-medium text-zinc-200 transition"
          >
            Acessar com E-mail e Senha
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        {/* Grid de Pilares */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full text-left">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#23273D] bg-[#12141F]/90 p-5 hover:border-[#D4AF37]/40 transition"
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3 ${pillar.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="font-serif text-base font-semibold text-zinc-100">
                  {pillar.title}
                </h2>
                <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="relative z-10 border-t border-[#23273D]/70 py-5 px-6 text-center text-xs text-zinc-500">
        Portal Arcano • Alquimia Noturna
      </footer>
    </main>
  );
}
