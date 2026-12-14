"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  ShieldAlert,
  Sparkles,
  HeartPulse,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { auth } from "@/lib/firebase/client";
import { isMasterEmail } from "@/lib/auth/master";
import { cn } from "@/lib/utils";
import type {
  ChatIntentOption,
  CompleteProfilePayload,
  GenderIdentity,
  InterestedInOption,
} from "@/types";

const GENDER_OPTIONS: { value: GenderIdentity; label: string }[] = [
  { value: "feminino", label: "Feminino" },
  { value: "masculino", label: "Masculino" },
  { value: "nao_binario", label: "Não-binário" },
  { value: "outro", label: "Outro" },
  { value: "prefiro_nao_informar", label: "Prefiro não informar" },
];

const INTERESTED_OPTIONS: { value: InterestedInOption; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "feminino", label: "Feminino" },
  { value: "masculino", label: "Masculino" },
  { value: "nenhum", label: "Nenhum (apenas uso pessoal)" },
];

const CHAT_INTENT_OPTIONS: { value: ChatIntentOption; label: string }[] = [
  { value: "amizade_espiritual", label: "Amizade Espiritual" },
  { value: "troca_oracular", label: "Troca Oracular" },
  { value: "conexao_amorosa", label: "Conexão Amorosa / Sinastria" },
  { value: "apenas_estudos", label: "Apenas Estudos" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Etapa 1 = Formulário | Etapa 2 = Confirmação Dupla dos Dados Natais
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [doubleConfirmed, setDoubleConfirmed] = useState(false);

  // Dados natais
  const [fullNameBirth, setFullNameBirth] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthTimeUnknown, setBirthTimeUnknown] = useState(false);
  const [birthCity, setBirthCity] = useState("");
  const [birthState, setBirthState] = useState("");
  const [birthCountry, setBirthCountry] = useState("Brasil");

  // Perfil social / chat
  const [gender, setGender] = useState<GenderIdentity>("prefiro_nao_informar");
  const [interestedIn, setInterestedIn] = useState<InterestedInOption>("todos");
  const [chatIntent, setChatIntent] =
    useState<ChatIntentOption>("amizade_espiritual");
  const [discoverableInChat, setDiscoverableInChat] = useState(false);

  // Flags de saúde (segurança para banhos e ervas)
  const [pregnant, setPregnant] = useState(false);
  const [hypertensive, setHypertensive] = useState(false);
  const [allergiesText, setAllergiesText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace("/login");
        return;
      }
      setUser(currentUser);
      if (currentUser.displayName && !displayName) {
        setDisplayName(currentUser.displayName);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [router, displayName]);

  function handleProceedToConfirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!birthTimeUnknown && !birthTime) {
      setError(
        "Informe a hora de nascimento ou marque a opção 'Não sei minha hora de nascimento'."
      );
      return;
    }

    setDoubleConfirmed(false);
    setStep("confirm");
  }

  async function handleFinalSubmit() {
    if (!user) return;
    if (!doubleConfirmed) {
      setError("Marque a caixa de confirmação dupla antes de prosseguir.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const token = await user.getIdToken();
      const allergies = allergiesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload: CompleteProfilePayload = {
        fullNameBirth: fullNameBirth.trim(),
        displayName: displayName.trim(),
        birthDate,
        birthTime: birthTimeUnknown ? null : birthTime,
        birthTimeUnknown,
        birthCity: birthCity.trim(),
        birthState: birthState.trim(),
        birthCountry: birthCountry.trim(),
        gender,
        interestedIn,
        chatIntent,
        discoverableInChat,
        healthFlags: {
          pregnant,
          hypertensive,
          allergies,
        },
      };

      const res = await fetch("/api/auth/complete-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Erro ao salvar seu perfil.");
      }

      router.push("/dashboard");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao concluir cadastro.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!authReady) {
    return (
      <main className="min-h-screen bg-[#090A0F] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
      </main>
    );
  }

  const isMaster = isMasterEmail(user?.email);

  return (
    <main className="min-h-screen bg-[#090A0F] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#12141F] border border-[#23273D] text-xs font-mono text-[#D4AF37] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SINTONIZAÇÃO INICIAL</span>
          </div>
          <h1 className="font-serif text-3xl text-[#F3F4F6]">
            {step === "form"
              ? "Dados Natais & Alquimia Pessoal"
              : "Confirmação Dupla dos Dados Natais"}
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            {isMaster
              ? "Conta Master detectada: acesso irrestrito e sem trava de perfil."
              : "Seus dados natais calculam seu Mapa Astral, Numerologia e Arcanos. Após confirmados, serão travados."}
          </p>
        </header>

        {step === "form" ? (
          <form
            onSubmit={handleProceedToConfirm}
            className="bg-[#12141F] border border-[#23273D] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            {/* Seção 1: Dados Natais */}
            <div className="space-y-4">
              <h2 className="font-serif text-lg text-[#D4AF37] border-b border-[#23273D] pb-2">
                1. Dados de Nascimento
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Nome Completo de Nascimento (para Numerologia)
                  </label>
                  <input
                    type="text"
                    required
                    value={fullNameBirth}
                    onChange={(e) => setFullNameBirth(e.target.value)}
                    placeholder="Ex: Maria Clara de Oliveira"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Como prefere ser chamado(a) no Portal
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ex: Maria Clara"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm font-mono focus:outline-none focus:border-[#6366F1]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Hora de Nascimento
                  </label>
                  <input
                    type="time"
                    disabled={birthTimeUnknown}
                    required={!birthTimeUnknown}
                    value={birthTimeUnknown ? "" : birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className={cn(
                      "w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm font-mono focus:outline-none focus:border-[#6366F1]",
                      birthTimeUnknown && "opacity-40 cursor-not-allowed"
                    )}
                  />
                  <label className="mt-2 inline-flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={birthTimeUnknown}
                      onChange={(e) => {
                        setBirthTimeUnknown(e.target.checked);
                        if (e.target.checked) setBirthTime("");
                      }}
                      className="rounded border-[#23273D] bg-[#090A0F] accent-[#D4AF37]"
                    />
                    Não sei minha hora de nascimento
                  </label>
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Cidade Natal
                  </label>
                  <input
                    type="text"
                    required
                    value={birthCity}
                    onChange={(e) => setBirthCity(e.target.value)}
                    placeholder="Ex: São Paulo"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">
                      Estado / UF
                    </label>
                    <input
                      type="text"
                      required
                      value={birthState}
                      onChange={(e) => setBirthState(e.target.value)}
                      placeholder="Ex: SP"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1.5">
                      País
                    </label>
                    <input
                      type="text"
                      required
                      value={birthCountry}
                      onChange={(e) => setBirthCountry(e.target.value)}
                      placeholder="Brasil"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Seção 2: Identidade & Intenção */}
            <div className="space-y-4">
              <h2 className="font-serif text-lg text-[#6366F1] border-b border-[#23273D] pb-2">
                2. Identidade & Conexões
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Gênero
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as GenderIdentity)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Interesse
                  </label>
                  <select
                    value={interestedIn}
                    onChange={(e) =>
                      setInterestedIn(e.target.value as InterestedInOption)
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  >
                    {INTERESTED_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-300 mb-1.5">
                    Intenção no Chat
                  </label>
                  <select
                    value={chatIntent}
                    onChange={(e) =>
                      setChatIntent(e.target.value as ChatIntentOption)
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#6366F1]"
                  >
                    {CHAT_INTENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={discoverableInChat}
                  onChange={(e) => setDiscoverableInChat(e.target.checked)}
                  className="rounded border-[#23273D] bg-[#090A0F] accent-[#6366F1]"
                />
                Permitir que meu perfil apareça no Chat Astrológico (Sinastria)
              </label>
            </div>

            {/* Seção 3: Flags de Saúde */}
            <div className="space-y-4">
              <h2 className="font-serif text-lg text-[#10B981] border-b border-[#23273D] pb-2 flex items-center gap-2">
                <HeartPulse className="w-4 h-4" />
                3. Segurança Botânica (Banhos & Ervas)
              </h2>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pregnant}
                    onChange={(e) => setPregnant(e.target.checked)}
                    className="rounded border-[#23273D] bg-[#090A0F] accent-[#10B981]"
                  />
                  Gestante
                </label>

                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hypertensive}
                    onChange={(e) => setHypertensive(e.target.checked)}
                    className="rounded border-[#23273D] bg-[#090A0F] accent-[#10B981]"
                  />
                  Hipertenso(a)
                </label>
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1.5">
                  Alergias conhecidas (separadas por vírgula, opcional)
                </label>
                <input
                  type="text"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  placeholder="Ex: arruda, cânfora, lavanda"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm focus:outline-none focus:border-[#10B981]"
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
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2c] text-[#090A0F] font-semibold text-sm transition-colors"
            >
              <span>Revisar e Confirmar Dados Natais</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <section className="bg-[#12141F] border border-[#D4AF37]/40 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30">
              <ShieldAlert className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-200 space-y-1">
                <p className="font-semibold text-[#D4AF37]">
                  Atenção: Confirmação Dupla Obrigatória
                </p>
                <p>
                  {isMaster
                    ? "Como usuário Master, você poderá ajustar esses dados futuramente, mas confirme se estão exatos."
                    : "Após confirmar, seus dados natais serão travados (profileLocked = true) para garantir integridade absoluta do seu Mapa Astral e Numerologia."}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#090A0F] p-5 rounded-xl border border-[#23273D]">
              <div>
                <dt className="text-xs text-zinc-500">Nome de Nascimento</dt>
                <dd className="font-medium text-zinc-100 mt-0.5">
                  {fullNameBirth}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Nome de Exibição</dt>
                <dd className="font-medium text-zinc-100 mt-0.5">
                  {displayName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Data de Nascimento</dt>
                <dd className="font-mono text-zinc-100 mt-0.5">{birthDate}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Hora de Nascimento</dt>
                <dd className="font-mono text-zinc-100 mt-0.5">
                  {birthTimeUnknown
                    ? "Desconhecida (mapa solar)"
                    : birthTime}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Local de Nascimento</dt>
                <dd className="text-zinc-100 mt-0.5">
                  {birthCity}, {birthState} — {birthCountry}
                </dd>
              </div>
            </dl>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#090A0F] border border-[#23273D] cursor-pointer">
              <input
                type="checkbox"
                checked={doubleConfirmed}
                onChange={(e) => setDoubleConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-[#23273D] bg-[#090A0F] accent-[#D4AF37]"
              />
              <span className="text-xs text-zinc-300 leading-relaxed">
                Confirmo pela segunda vez que meu nome completo de registro,
                data, hora (ou desconhecimento dela) e local de nascimento estão
                corretos.
              </span>
            </label>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStep("form")}
                className="sm:w-1/3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#23273D] bg-[#090A0F] hover:border-zinc-500 text-sm text-zinc-300 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Corrigir</span>
              </button>

              <button
                type="button"
                disabled={submitting || !doubleConfirmed}
                onClick={handleFinalSubmit}
                className="sm:w-2/3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2c] text-[#090A0F] font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar e Entrar no Portal</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
