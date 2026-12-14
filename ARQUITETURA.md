\# ARQUITETURA OFICIAL — PORTAL ARCANO



\## 1. REGRAS DE OURO (INVIOLÁVEIS)

\- \*\*Zero Placebos:\*\* Nenhuma resposta pode ser genérica ou simulada. Todo cálculo astrológico usa `astronomy-engine` real; todo cálculo numerológico usa tabelas cabalística/pitagórica com tratamento de acentos PT-BR; todo sorteio oracular usa `crypto.randomInt` no servidor.

\- \*\*Conta Master (`eduardohnpokk@gmail.com`):\*\* Sempre que `user.email === 'eduardohnpokk@gmail.com'`, o sistema garante automaticamente `role: 'master'`, `subscription.tier: 'premium'`, acesso irrestrito a todos os módulos, cotas ilimitadas e isenção de travas de perfil (`profileLocked: false`).

\- \*\*Economia Extrema de Tokens:\*\*

&#x20; - NO ANTIGRAVITY: Nunca reescreva arquivos inteiros que não precisaram de alteração. Crie apenas os arquivos da fase solicitada.

&#x20; - NA API DO GEMINI (ORÁCULOS): Use exclusivamente `gemini-3.5-flash-lite` com `temperature: 0.3` e `maxOutputTokens: 650`. Envie prompts enxutos em JSON contendo apenas os símbolos sorteados e a pergunta.

\- \*\*Design System ("Alquimia Noturna"):\*\* Dark Mode nativo (`#090A0F` fundo, `#12141F` cards, `#23273D` bordas, `#D4AF37` Ouro Alquímico, `#6366F1` Índigo Celeste, `#10B981` Esmeralda Botânica). Fontes: `Cinzel` (títulos), `Plus Jakarta Sans` (texto), `JetBrains Mono` (dados técnicos).



\## 2. ÁRVORE DE PASTAS OFICIAL

portal-arcano/

├── ARQUITETURA.md

├── firestore.rules

├── firestore.indexes.json

├── .env.local

└── src/

&#x20;   ├── app/

&#x20;   │   ├── layout.tsx

&#x20;   │   ├── page.tsx

&#x20;   │   ├── (auth)/

&#x20;   │   │   ├── login/page.tsx

&#x20;   │   │   └── onboarding/page.tsx

&#x20;   │   ├── (dashboard)/

&#x20;   │   │   ├── layout.tsx

&#x20;   │   │   ├── dashboard/page.tsx

&#x20;   │   │   ├── oraculos/page.tsx

&#x20;   │   │   ├── astrologia/page.tsx

&#x20;   │   │   ├── numerologia/page.tsx

&#x20;   │   │   ├── arcanos/page.tsx

&#x20;   │   │   ├── banhos/page.tsx

&#x20;   │   │   ├── rituais/page.tsx

&#x20;   │   │   ├── chat/page.tsx

&#x20;   │   │   └── assinatura/page.tsx

&#x20;   │   └── api/

&#x20;   │       ├── auth/complete-profile/route.ts

&#x20;   │       ├── oracles/cast/route.ts

&#x20;   │       ├── astrology/daily/route.ts

&#x20;   │       ├── baths/recommend/route.ts

&#x20;   │       ├── rituals/recommend/route.ts

&#x20;   │       ├── family/analyze/route.ts

&#x20;   │       ├── chat/send/route.ts

&#x20;   │       └── webhooks/mercadopago/route.ts

&#x20;   ├── components/

&#x20;   │   ├── ui/

&#x20;   │   ├── layout/

&#x20;   │   ├── astrology/

&#x20;   │   ├── oracles/

&#x20;   │   ├── numerology/

&#x20;   │   ├── wellness/

&#x20;   │   └── chat/

&#x20;   ├── lib/

&#x20;   │   ├── auth/master.ts                  # Constante MASTER\_EMAIL = 'eduardohnpokk@gmail.com' e helpers

&#x20;   │   ├── firebase/client.ts

&#x20;   │   ├── firebase/admin.ts

&#x20;   │   ├── gemini/client.ts

&#x20;   │   └── mercadopago/client.ts

&#x20;   ├── engines/

&#x20;   │   ├── astronomy.engine.ts

&#x20;   │   ├── numerology.engine.ts

&#x20;   │   ├── arcanos.engine.ts

&#x20;   │   ├── oracles.engine.ts

&#x20;   │   ├── baths.engine.ts

&#x20;   │   ├── rituals.engine.ts

&#x20;   │   └── synastry.engine.ts

&#x20;   └── types/

&#x20;       └── index.ts                        # Todas as interfaces TypeScript consolidadas



\## 3. MODELAGEM FIRESTORE

\- `users/{uid}`:

&#x20; - `email`: string

&#x20; - `role`: `'user' | 'master'`

&#x20; - `profile`: `{ fullNameBirth, displayName, birthDate, birthTime, birthTimeUnknown, birthCity, birthState, birthCountry, latitude, longitude, timezone, gender, interestedIn, chatIntent, discoverableInChat, healthFlags: { pregnant, hypertensive, allergies }, profileLocked }`

&#x20; - `subscription`: `{ tier: 'free' | 'premium', status: 'active' | 'past\_due' | 'canceled', mpSubscriptionId, validUntil }`

&#x20; - `quotas`: `{ lastResetDate, oraclesUsedToday, streakDays }`

&#x20; - `computed\_core`: `{ natalChart, numerology, personalArcana }`

\- Subcoleções de `users/{uid}`:

&#x20; - `oracle\_readings/{readingId}`

&#x20; - `family\_members/{memberId}` (máx 5 membros, somente resumo sistêmico sem mapa individual completo)

&#x20; - `annual\_arcanas/{year}` (dinâmico via `new Date().getFullYear()`)

\- Coleções Globais:

&#x20; - `catalog\_herbs/{herbId}`, `catalog\_rituals/{ritualId}`, `catalog\_oracles/{symbolId}`

&#x20; - `matches/{matchId}` + subcoleção `messages/{messageId}`

&#x20; - `payments\_log/{eventId}`

