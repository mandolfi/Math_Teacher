# Mathe Teacher (nome provvisorio)

Matematica interattiva per la **5ª classe del Gymnasium bavarese** (LehrplanPLUS G9).
Lezioni brevi con animazioni a passi e numeri veri, laboratori-challenge manipolabili,
esercizi generati con diagnosi dell'errore specifico. Lingue: **DE** (default), IT, EN —
i termini scolastici restano in tedesco.

Live: https://mathe-teacher.vercel.app

## Stato: Fase 3 (account e progressi salvati)

Tutti e **7 i Lernbereiche** completi (112 ore indicative):

- **28 lezioni** (4 per blocco) con struttura fissa: aggancio, spiegazione, glossario,
  animazione a passi, esempio svolto, errore tipico, 3 cose da ricordare, mini-check
- **7 laboratori-challenge** manipolabili (retta numerica viva, conto in banca,
  geometria dinamica, fabbrica dei numeri primi, macchina dei termini,
  mercato e misure, pavimenta la stanza), XP 60–70
- **Esercizi generati** per ogni blocco (3 livelli), feedback che diagnostica
  l'errore specifico (tassonomia PRD), secondo tentativo guidato, soluzione passo passo
- **Ripasso adattivo** (`/wiederholen`): sessioni mirate sugli errori più frequenti,
  segnalazione dei prerequisiti deboli
- **Simulazioni Schulaufgabe** (`/schulaufgabe`): per blocco e miste, calcolo +
  costruzione + Sachaufgabe con ragionamento guidato, timer opzionale,
  correzione con punteggio e analisi per tipo di errore
- **Account gratuito** (Google o email/password con recupero, nickname invece
  del nome vero): demo e contenuti restano accessibili senza login, con
  progressi in `localStorage`; con account i progressi si salvano su Neon
  Postgres e si sincronizzano tra dispositivi (migrazione automatica dei
  progressi locali al primo accesso, merge unione/max senza perdite)
- **Vista genitore** in sola lettura in `/konto` (progressi per blocco,
  punti forti/deboli, cosa ripassare), export dati JSON e cancellazione
  account self-service; pagine `/privacy` e `/terms` DE/IT/EN
- Senza variabili env (locale/CI) build e app funzionano in modalità ospite:
  il login mostra uno stato "non configurato" pulito

## Avvio locale

```bash
npm install
npm run dev     # http://localhost:3200
npm test        # test motore/contenuti (node --test)
npm run build && npm start
```

## Struttura

- `lib/content.ts` + `lib/blocks/b*.ts` — blocchi e lezioni come dati strutturati
- `lib/gen/b*.ts` — generatori esercizi per blocco (contratto in `lib/exercise-types.ts`)
- `lib/math.ts` — motore matematico puro e helper (primi, unità, termini, geometria)
- `lib/adaptive.ts` — ripasso adattivo e prerequisiti deboli
- `lib/schulaufgabe.ts` — Sachaufgaben con ragionamento guidato
- `lib/i18n.ts` — testi interfaccia, feedback e nomi errori DE/IT/EN
- `lib/progress.tsx` / `lib/progress-types.ts` — progressi locali + sync account
- `lib/progress-merge.ts` — sanitizzazione/merge progressi (puro, testato)
- `lib/auth/` + `lib/db.ts` — Neon Auth e Neon Postgres (pattern AI Teacher,
  database separato; env: `DATABASE_URL`, `NEON_AUTH_BASE_URL`,
  `NEON_AUTH_COOKIE_SECRET`, collegate dall'integrazione Neon su Vercel)
- `app/` — `/`, `/kurs`, `/lektion/[id]`, `/labor`, `/labor/[code]`, `/uebungen`,
  `/wiederholen`, `/schulaufgabe`, `/login`, `/signup`, `/forgot-password`,
  `/reset-password`, `/konto`, `/privacy`, `/terms`, API in `app/api/`
- `components/` — header, renderer visual SVG, animazione a passi,
  carta esercizio unificata, laboratori in `components/labs/`
- `tests/` — test motore, contenuti e generatori per blocco
