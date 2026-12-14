"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Sparkles, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase/client";
import { cn } from "@/lib/utils";
import type { UserDocument } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function redirectAfterAuth(uid: string) {
    try {
      const userSnap = await getDoc(doc(db, "users", uid));
      if (userSnap.exists()) {
        const data = userSnap.data() as Partial<UserDocument>;
        if (data.profile?.birthDate && data.profile?.fullNameBirth) {
          router.push("/dashboard");
          return;
        }
      }
      router.push("/onboarding");
    } catch {
      router.push("/onboarding");
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await redirectAfterAuth(cred.user.uid);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não foi possível entrar com o Google.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const cred =
        mode === "login"
          ? await signInWithEmailAndPassword(auth, email.trim(), password)
          : await createUserWithEmailAndPassword(auth, email.trim(), password);

      await redirectAfterAuth(cred.user.uid);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Falha na autenticação. Verifique suas credenciais.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090A0F] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Glows sutis da paleta Alquimia Noturna */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[#6366F1]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 w-[420px] h-[420px] rounded-full bg-[#D4AF37]/10 blur-[120px]" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#D4AF37]/40 bg-[#12141F] text-[#D4AF37] mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-wide text-[#D4AF37]">
            Portal Arcano
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            Astrologia de precisão, numerologia cabalística e oráculos.
          </p>
        </div>

        <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090A0F] border border-[#23273D] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={cn(
                "py-2 text-sm font-medium rounded-lg transition-colors",
                mode === "login"
                  ? "bg-[#23273D] text-[#D4AF37]"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={cn(
                "py-2 text-sm font-medium rounded-lg transition-colors",
                mode === "register"
                  ? "bg-[#23273D] text-[#D4AF37]"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Criar Conta
            </button>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-[#23273D] bg-[#090A0F] hover:border-[#D4AF37]/60 text-sm font-medium text-zinc-100 transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continuar com Google
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#23273D]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest">
              <span className="bg-[#12141F] px-3 text-zinc-500 font-mono">
                ou via e-mail
              </span>
            </div>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2c] text-[#090A0F] font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === "login" ? "Acessar Portal" : "Iniciar Jornada"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
