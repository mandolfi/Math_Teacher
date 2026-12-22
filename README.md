# Mathe Teacher (nome provvisorio)

Piattaforma di apprendimento familiare: **Matematica, Deutsch, Englisch,
Geographie, Natur und Technik** per **Klasse 5 e 6 Gymnasium Bayern**
(LehrplanPLUS, contenuti originali) + **Grundschule Klasse 1**
(Deutsch/Mathe/HSU, quasi senza testo, TTS tedesco, lettere tracciate col dito).
I bambini guadagnano XP studiando; i genitori fissano regole e premi
(15 XP = 45 min Switch, 100 XP = tempo extra, 1000 XP = giocattolo),
approvano i riscatti e vedono dashboard con tempo di studio, XP,
argomenti deboli. Lingue DE (default), IT, EN.

Live (fase 4): https://mathe-teacher.vercel.app — la fase 5 è su branch
dedicato, in attesa di deploy unico approvato.

## Stato: Fase 5 (Klasse 6 + famiglia + materie + Grundschule)

- **Matematica Klasse 5+6**: 15 Lernbereiche, **60 lezioni interattive**,
  **15 laboratori-challenge**, **117 tipi di esercizio generati**
  (Boss/Sachaufgaben per blocco, aritmetica razionale esatta Klasse 6),
  Schulaufgabe per blocco/mista, ripasso adattivo, selettore classe
  `?klasse=5|6`
- **Materie Klasse 5+6**: Deutsch, Englisch, Geographie, Natur und Technik —
  8 corsi, 32 blocchi, **96 lezioni**, **384 esercizi** banca verificata
  (choice/input/order/match con diagnosi), challenge manipolabile per materia
  (Satzbau-Werkstatt, Word-Builder, mappa SVG, esperimento virtuale)
- **Grundschule Klasse 1**: Buchstaben match, tracciamento lettere su canvas
  con riconoscimento tollerante, contare/addizioni entro 10, forme/colori,
  HSU stagioni/corpo/Ampel; stelle, niente Boss/timer; XP integrati
- **Piattaforma famiglia**: registro eventi XP con timestamp/materia/classe/
  fonte, saldo spendibile separato da XP totali, tempo di studio (heartbeat),
  anti-farming (rendimenti decrescenti ripetizioni), regole genitori
  giornaliere/settimanali/goal/paghetta, richiesta+approvazione riscatti,
  dashboard genitori/bambino, profili bambino con PIN, codice invito secondo
  genitore, API `/api/family` con tabelle Neon (503 senza env; UI locale
  localStorage con export/import finché il sync famiglia non è attivo)
- **Missioni quotidiane** deterministiche per giorno/classe sugli argomenti
  deboli + ripetizione spaziata; migrazione progressi senza perdita
  (XP storici = evento di apertura nel registro)

Dettaglio fasi 1-4 qui sotto.

## Stato: Fase 4 (lezioni interattive, esercizi-gioco, badge)

Tutti e **7 i Lernbereiche** completi (112 ore indicative):

- **28 lezioni interattive** (4 per blocco, fase 4): missione concreta →
  prevedi-prima-di-rivelare → idea a passi brevi → animazione con
  play/pausa/step → manipolazione con slider/stepper e numeri veri →
  checkpoint con feedback immediato → esempio, errore tipico, 3 cose da
  ricordare, mini-check, mini-sfida «prova tu» verso il laboratorio;
  barra di avanzamento e XP di sessione (parte dei +20 XP di completamento)
- **7 laboratori-challenge** manipolabili (retta numerica viva, conto in banca,
  geometria dinamica, fabbrica dei numeri primi, macchina dei termini,
  mercato e misure, pavimenta la stanza), XP 60–70
- **60 tipi di esercizio generati** (fase 4): livelli 1–3 + **livello 4 Boss**
  per blocco (problemi composti multi-passo, badge Boss nei progressi sync),
  7 Sachaufgaben testuali, nuovi input (tap-to-order, Zahlengerade,
  abbina coppie, completa tabella), tastiera matematica mobile accessibile;
  feedback che diagnostica l'errore specifico, secondo tentativo guidato,
  soluzione passo passo
- **Modalità gioco esercizi**: difficoltà adattiva (serie corrette propongono
  il livello superiore, errori quello inferiore, senza punizioni),
  combo con moltiplicatore punti di sessione, missione per blocco con
  barra, sfida a tempo solo opzionale
- **Livelli XP e badge** (fase 4): 10 livelli con soglie/nomi DE/IT/EN,
  badge per blocco, badge Boss e badge extra derivati dai progressi;
  niente streak punitive, niente classifiche
- **Landing per genitori, SEO e PWA** (fase 4): benefici, FAQ, numeri reali
  del prodotto; metadata/canonical/Open Graph per pagina, sitemap/robots,
  manifest+icone installabile, service worker prudente (mai cache di
  `/api/*` o pagine account), laboratori code-split con `next/dynamic`,
  target touch ≥44px e `prefers-reduced-motion`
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
- `lib/gen/b*.ts` + `lib/gen/{boss,sachaufgaben,interactions}.ts` — generatori
  esercizi (contratto in `lib/exercise-types.ts`, livelli 1–4)
- `lib/lesson-interactions.ts` + `components/lesson/` — missioni, predict,
  manipolazioni e checkpoint delle 28 lezioni (fase 4)
- `lib/game.ts` — difficoltà adattiva, combo/punti, missioni (puro, testato)
- `lib/gamification.ts` — livelli XP e badge derivati dai progressi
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
