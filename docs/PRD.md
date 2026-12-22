# PRD — Mathe Teacher «Famiglia»: XP come valuta, account famiglia, più materie e classi

| | |
|---|---|
| **Stato** | Bozza v0.1 per revisione |
| **Autore** | Marco (idea), bozza redatta con Claude |
| **Data** | 22/12/2026 |
| **Base di partenza** | Repo `mandolfi/math_teacher`, versione **0.4.0** |
| **Lingua del prodotto** | DE (default), IT, EN — i termini scolastici restano in tedesco |

---

## 1. Sintesi

Oggi Mathe Teacher è un'app di matematica per la 5ª classe del Gymnasium bavarese con gamification «leggera»: XP, livelli e badge, ma **niente streak punitive e niente classifiche**. Gli XP sono un punteggio puramente decorativo.

L'evoluzione proposta cambia il ruolo degli XP: diventano una **valuta reale della famiglia**. Il bambino guadagna XP studiando e i genitori decidono a cosa si possono convertire: minuti di Switch, cartoni, YouTube, paghetta, un giocattolo. L'app diventa così il «portinaio» del tempo davanti allo schermo, invece di uno strumento che il bambino apre solo se ne ha voglia.

Per reggere un uso quotidiano servono quattro cose che oggi mancano:

1. **Account famiglia** con ruoli (genitori e bambini) e una dashboard per ciascun ruolo.
2. **Un'economia XP** configurabile dai genitori (regole, obiettivi, riscatti) e protetta dagli abusi.
3. **Più materie e più classi**, a partire dalla 1ª elementare.
4. **Molti più esercizi**, perché un bambino che studia ogni giorno li esaurisce in fretta.

### Idea guida (dal messaggio di Marco)

> Mio figlio gioca 45 minuti al giorno alla Switch. Per giocare 45 minuti deve aver guadagnato almeno 15 XP sulla piattaforma. I genitori vedono quanto tempo studia, cosa ha studiato, dove sbaglia. I bambini studiano e basta, e vedono i propri progressi e gli obiettivi fissati dai genitori.

---

## 2. Analisi dello stato attuale (v0.4.0)

### 2.1 Cosa c'è già

- **Stack**: Next.js 16 (App Router), React 19, TypeScript, deploy su Vercel. Persistenza su **Neon Postgres** (driver HTTP serverless) e login con **Neon Auth** (Google o email/password). Test con `node --test`. PWA con service worker prudente.
- **Contenuti**: 7 Lernbereiche della 5ª Gymnasium (112 ore indicative), 28 lezioni interattive, 7 laboratori-challenge, **60 tipi di esercizio generati** (livelli 1–3 più Boss al livello 4), 7 Sachaufgaben, ripasso adattivo (`/wiederholen`), simulazioni di Schulaufgabe (`/schulaufgabe`). Circa 5.400 righe di generatori in `lib/gen/`.
- **Gamification** (`lib/gamification.ts`, `lib/game.ts`): 10 livelli XP, badge per blocco e Boss, difficoltà adattiva, combo con punti di sessione.
- **Economia XP attuale** (`lib/progress-types.ts`, `lib/game.ts`): 5 XP per esercizio corretto al primo tentativo, 2 al secondo, +20 per lezione completata, 60–70 per laboratorio. Il massimo «strutturale» è circa 1.020 XP più gli esercizi, senza tetto.
- **Account**: un utente = una riga in `mathe_teacher_profiles` (`user_id`, `email`, `name`, `lang`, `progress jsonb`). Sync con merge unione/max (`lib/progress-merge.ts`). Export JSON e cancellazione account self-service. Pagine `/privacy` e `/terms`.
- **Vista genitore**: esiste in `/konto`, ma è una **vista in sola lettura sullo stesso account del bambino** (progressi per blocco, punti forti/deboli, cosa ripassare). Non c'è separazione tra genitore e bambino.
- **Modalità ospite**: senza env o senza login tutto funziona con `localStorage`.

### 2.2 Cosa manca rispetto all'idea

| Esigenza | Stato attuale | Distanza |
|---|---|---|
| Account famiglia con più genitori e più bambini | 1 utente = 1 profilo, nessuna relazione | **Grande** (nuovo modello dati) |
| Il bambino non deve poter toccare le regole | Chi è loggato vede e modifica tutto | **Grande** (ruoli, PIN genitore) |
| XP come valuta spendibile | XP è un contatore monotono, solo decorativo | **Grande** (ledger, riscatti) |
| Tempo studiato | Non misurato | Medio (tracking attività) |
| Regole e obiettivi dei genitori | Non esistono | Grande |
| Dashboard genitori / bambini | Solo una vista genitore base | Medio |
| Più materie | Solo matematica | Grande (contenuti) |
| Più classi, dalla 1ª elementare | Solo 5ª Gymnasium | Grande (contenuti + curricula) |
| Tanti più esercizi | 60 tipi generati, ma la quantità varia | Medio–grande |
| Esercizi da prima elementare (tracciare lettere col dito, abbinare figure) | Input solo numerici/tap/tastiera | Medio (nuovi input) |

### 2.3 Vincoli tecnici da tenere presenti

- **Il client è fonte di verità degli XP.** Oggi `progress` è un blob jsonb che il client invia e il server unisce con `max`/unione. Per una valuta reale questo non basta: un bambino curioso potrebbe alterare il blob. Gli XP spendibili devono essere assegnati **lato server**.
- **Progresso come singolo jsonb**: va bene per un profilo, non per cronologia di eventi, tempo e riscatti. Serve un event log relazionale.
- **Nessun concetto di «sessione di studio»**: oggi non si sa quanti minuti il bambino abbia effettivamente studiato.
- **Next.js 16 ha breaking changes** (vedi `AGENTS.md`): ogni implementazione deve partire dalla documentazione in `node_modules/next/dist/docs/`.
- **Landing e SEO** parlano a genitori di studenti di 5ª Gymnasium: andranno rivisti quando cambia il posizionamento.

---

## 3. Obiettivi e non-obiettivi

### 3.1 Obiettivi

1. Ridurre il tempo di schermo «passivo» del bambino trasformandolo in tempo guadagnato studiando.
2. Dare ai genitori **controllo semplice**: poche regole chiare, risultato visibile.
3. Rendere lo studio un'abitudine quotidiana sostenibile, con abbastanza contenuti per non annoiarsi.
4. Coprire le materie e le classi della scuola primaria e del Gymnasium in modo progressivo.
5. Proteggere i dati dei minori e rendere l'economia XP difficile da aggirare.

### 3.2 Non-obiettivi (per ora)

- **Nessun controllo tecnico dei dispositivi.** L'app non blocca la Switch né YouTube: sono i genitori a far rispettare la regola, l'app dice «quanti minuti ha guadagnato oggi». (Integrazioni con Family Link, Screen Time o simili sono un'idea futura, non nel perimetro.)
- Nessuna classifica pubblica o social tra bambini.
- Nessuna chat o contenuto generato dagli utenti visibile ad altri.
- Nessuna pubblicità né monetizzazione verso i bambini.
- Nessuna app nativa: resta PWA.

---

## 4. Personas

### 4.1 Marco — genitore «regolatore»
Padre di un bambino di 5ª classe che passa troppo tempo con Switch e YouTube. Vuole una regola semplice da far rispettare («prima studi, poi giochi») senza litigare ogni sera. Ha poco tempo: vuole una dashboard da guardare in 30 secondi e capire se il figlio ha studiato e dove ha difficoltà.

### 4.2 Il secondo genitore (mamma)
Accede con un proprio account. Deve vedere gli stessi dati e poter modificare le regole, senza che le due versioni si sovrascrivano. Può avere idee diverse su premi e soglie: serve almeno una cronologia di chi ha cambiato cosa.

### 4.3 Luca — bambino di 5ª (10–11 anni)
Studia già con l'app. È motivato da obiettivi concreti e visibili («mancano 8 XP ai miei 45 minuti»). Rifiuta ciò che sembra una punizione o una noia. Sa leggere bene, ma non vuole configurare niente.

### 4.4 Sofia — bambina di 1ª elementare (6–7 anni)
Legge a fatica, non scrive ancora bene la tastiera. Ha bisogno di istruzioni **audio**, grafica grande, input col dito (tracciare lettere, trascinare, abbinare). Sessioni brevissime (5–10 minuti). Spesso usa l'app **insieme a un genitore**.

### 4.5 Il fratello maggiore, 8ª classe (fase successiva)
Studia materie diverse con livelli diversi dallo stesso account famiglia. Vuole autonomia e non vuole che il fratellino veda i suoi risultati.

---

## 5. User stories

Priorità: **P0** = MVP, **P1** = subito dopo, **P2** = più avanti.

### 5.1 Account famiglia
- **P0** Come genitore creo una famiglia e invito l'altro genitore con un link o un codice.
- **P0** Come genitore aggiungo un profilo bambino (nickname, classe, avatar) **senza email**: il bambino non ha un account personale con dati personali.
- **P0** Come bambino entro con un profilo scelto dalla schermata «chi studia?» e un PIN a 4 cifre o un'immagine segreta, su un dispositivo già autorizzato dal genitore.
- **P0** Come genitore, per accedere a dashboard e impostazioni, devo autenticarmi (sessione genitore, eventualmente con PIN rapido); il bambino non può arrivarci.
- **P1** Come genitore posso rimuovere un bambino o l'intera famiglia, esportare i dati ed eliminarli.
- **P2** Come genitore posso autorizzare più dispositivi per lo stesso bambino e revocarli.

### 5.2 Studio e XP
- **P0** Come bambino studio esercizi e lezioni e vedo subito gli XP guadagnati.
- **P0** Come bambino vedo sempre il mio **saldo di oggi**: XP guadagnati oggi, XP necessari per il premio del giorno, minuti sbloccati.
- **P0** Come bambino non perdo mai XP già guadagnati per aver sbagliato (nessuna penalità).
- **P1** Come bambino ricevo bonus per costanza (giorni consecutivi) **senza** perdere nulla se salto un giorno.

### 5.3 Regole, obiettivi e premi
- **P0** Come genitore creo **regole giornaliere**: «15 XP al giorno = 45 minuti di Switch».
- **P0** Come genitore creo **obiettivi a lungo termine**: «1.000 XP = un giocattolo», «100 XP in una settimana = 1 ora extra».
- **P0** Come genitore vedo un elenco dei premi **guadagnati ma non ancora consumati/consegnati** e li segno come consegnati.
- **P0** Come bambino vedo gli obiettivi fissati dai genitori e quanto manca a ciascuno.
- **P1** Come genitore decido se gli XP si **consumano** (valuta) o si **accumulano** (punteggio), per ogni premio.
- **P1** Come genitore imposto un tetto giornaliero (es. massimo 90 minuti di schermo sbloccabili al giorno).
- **P1** Come genitore concedo un bonus o tolgo XP manualmente, con una nota.
- **P2** Come genitore creo premi a catalogo che il bambino può «richiedere» e io approvo.

### 5.4 Dashboard
- **P0** Come genitore vedo per ogni bambino: XP guadagnati (oggi / settimana / totale), minuti di studio, materie studiate, esercizi svolti e percentuale di correttezza.
- **P0** Come genitore vedo **argomenti deboli** e cosa farlo ripassare (si appoggia sull'analisi errori esistente).
- **P0** Come bambino vedo la mia dashboard: XP, livello, obiettivi, streak positiva, badge.
- **P1** Come genitore ricevo un riepilogo settimanale (email o schermata).
- **P1** Come genitore confronto le settimane per capire se la costanza migliora.

### 5.5 Materie e classi
- **P0** Come bambino di 5ª studio **matematica** (già esistente) con gli XP collegati alla famiglia.
- **P1** Come bambino di 1ª–4ª elementare studio matematica, tedesco e HSA (Heimat- und Sachunterricht).
- **P1** Come bambino di 5ª–6ª studio anche tedesco, inglese, Natur und Technik, geografia.
- **P2** Come bambino delle classi superiori accedo ad altre materie.
- **P1** Come bambino di 1ª elementare traccio lettere col dito, abbino figure e colori, scelgo animali che iniziano per una lettera, ascolto le istruzioni.

### 5.6 Contenuti
- **P0** Come bambino trovo abbastanza esercizi da studiare ogni giorno per settimane senza ripetizioni evidenti.
- **P1** Come genitore posso scegliere quali materie sono «valide» per i premi (es. oggi conta solo la matematica).

---

## 6. Requisiti funzionali

### 6.1 Account famiglia e ruoli

**Modello ruoli**

| Ruolo | Autenticazione | Può |
|---|---|---|
| **Genitore** | Neon Auth (Google / email+password) | Tutto: dashboard, regole, premi, profili bambino, dati famiglia |
| **Bambino** | Profilo senza credenziali personali + PIN, sul dispositivo autorizzato | Studiare, vedere la propria dashboard e gli obiettivi, **non** modificare nulla |

Scelte di fondo:
- **I bambini non hanno email, né password, né account Neon Auth personale.** Sono profili della famiglia, accessibili tramite il dispositivo autorizzato e un PIN. Riduce al minimo i dati personali di minori (vedi §9).
- Il passaggio da modalità bambino a modalità genitore richiede **ri-autenticazione** (PIN genitore o login). Il bambino non deve poter aprire le impostazioni toccando un menu.
- Una famiglia ha **1–4 genitori** e **1–6 bambini** (limiti da confermare).

### 6.2 Economia XP

**Principio: due contatori distinti**

- **XP guadagnati (lifetime)**: cresce solo, alimenta livelli, badge e obiettivi a lungo termine («1.000 XP = giocattolo»). Non diminuisce mai.
- **Credito spendibile** (per le regole che consumano): se un premio è una valuta (minuti di gioco), si «spende» dal credito. Il credito giornaliero **scade a fine giornata** per default, così non si accumulano ore di gioco da un giorno all'altro (configurabile).

Questo evita il problema «ho studiato 3 ore sabato, quindi gioco tutta la settimana» e rende chiaro cosa è punteggio e cosa è moneta.

**Tipi di regola** (tutti configurati dai genitori, per bambino o per famiglia):

1. **Soglia + conversione al minuto (regola base)**: «15 XP (≈15 min di studio) → 45 min di Switch, poi 1 XP = 1 minuto di gioco».
2. **Conversione lineare**: «1 XP = N minuti» (con tetto giornaliero); la regola base è un caso particolare (pacchetto base + 1:1).
3. **Soglia settimanale → bonus**: «100 XP in settimana → 1 ora extra».
4. **Obiettivo cumulativo → premio**: «1.000 XP → giocattolo», «5.000 XP → paghetta +€2».
5. **Premio libero** a catalogo (P2).

Marco ha confermato che **gli XP vanno tutti tarati**: 15 min di studio → 45 min di gioco, poi 1 min per 1 min. Le soglie degli obiettivi a lungo termine (1.000 XP, 100 XP/settimana) restano valori illustrativi da ricalcolare con la nuova scala.

**Modello di conversione deciso (Marco, 22/12/2026).** Il gioco si guadagna in base al **tempo di studio effettivo**:

- i primi **15 minuti di studio** sbloccano i primi **45 minuti di gioco** (il «pacchetto base»);
- oltre i 15 minuti, **ogni minuto di studio vale un minuto di gioco**.

In formula, con `S` = minuti di studio attivo del giorno: `gioco(S) = 3·S` se `S < 15` (proporzionale), `45 + (S − 15)` se `S ≥ 15`. Esempi: 10 min → 30 min di gioco, 15 min → 45, 30 min → 60, 45 min → 75. Il **credito scade ogni sera** (decisione provvisoria di Marco, da riconfermare: «mi pare buono» sulla proposta, vedi Q2).

**XP calibrati sul tempo, non il contrario.** Per tenere un'unica valuta, gli XP sono tarati in modo che **1 XP ≈ 1 minuto di studio attivo di un bambino medio** della classe. La soglia dell'esempio («15 XP → 45 minuti») diventa quindi coerente: 15 XP ≈ 15 minuti di studio. Il numero di XP di ogni esercizio, lezione e laboratorio non è più «5 / 20 / 60» a caso, ma deriva dal tempo mediano misurato per completarlo (con un minimo e un massimo per classe e livello). Oggi 5 XP per esercizio significherebbe 3 esercizi = 15 XP, cioè pochi minuti: va ricalibrato, probabilmente a circa 0,3–1 XP per esercizio breve a seconda del tipo, dopo aver misurato i tempi reali (domanda Q1).

Il tempo mediano per esercizio si misura dai dati di `mt_attempts` (durata per tipo e livello) già nel modello dati. Fino ad avere dati sufficienti si usano stime iniziali e si ricalcola periodicamente.

**Conseguenza per l'anti-abuso.** Il credito si calcola dagli **XP**, non dal tempo grezzo: gli XP già incorporano il tempo atteso, ma non si possono ottenere lasciando l'app aperta o rispondendo a caso (vedi §10). Il tempo attivo misurato serve per la calibrazione, la dashboard e come controllo di coerenza (XP troppo alti rispetto al tempo attivo = anomalia).

### 6.3 Misura del tempo di studio

- L'app registra **sessioni di studio** con inizio, fine e **tempo attivo** (esclude pause e schede in background; timeout di inattività, es. 60 s).
- Il tempo mostrato ai genitori è tempo attivo, non tempo «a schermo aperto».
- Il tempo attivo è la **base di calibrazione degli XP** (1 XP ≈ 1 minuto di studio, vedi §6.2) e un controllo di coerenza. **La valuta si calcola dagli XP, non dal tempo grezzo**, per non premiare chi lascia l'app aperta.

### 6.4 Dashboard

**Genitore** (per bambino, selezionabile):
- Oggi: XP guadagnati, tempo attivo, credito sbloccato (minuti), stato della regola giornaliera.
- Settimana/mese: grafico XP e minuti per giorno, giorni attivi.
- Per materia: XP, esercizi, % corrette, tempo.
- Punti deboli: argomenti con più errori, tipologie di errore (riuso della diagnosi esistente), suggerimento «da ripassare».
- Premi: guadagnati, da consegnare, consegnati.
- Cronologia degli eventi rilevanti (XP assegnati a mano, regole modificate, da chi).

**Bambino**:
- Barra «XP di oggi» verso il premio della giornata, in linguaggio concreto («ancora 6 XP per i tuoi 45 minuti»).
- Obiettivi impostati dai genitori e avanzamento.
- Livello, badge, giorni di costanza (solo in positivo).
- Materie e prossimo argomento consigliato.
- Nessun dato sui fratelli.

### 6.5 Materie e classi

**Struttura curricolare**: `Materia → Classe → Lernbereich/Argomento → Lezione/Esercizi`. Oggi esiste implicitamente solo «Mathematik → 5 → 7 blocchi».

Materie previste, per fasi:

| Fase | Primarstufe 1ª–4ª | Gymnasium 5ª–6ª | Classi superiori |
|---|---|---|---|
| Matematica | ✅ | ✅ (5ª già c'è) | più avanti |
| Tedesco | ✅ | ✅ | più avanti |
| HSA (Heimat- und Sachunterricht) | ✅ | — | — |
| Natur und Technik | — | ✅ | — |
| Inglese | — | ✅ | più avanti |
| Geografia | — | ✅ | più avanti |
| Altre | — | — | da definire |

Ogni classe segue il **LehrplanPLUS bavarese** della propria materia; va verificato e trascritto un elenco di competenze per classe (domanda Q6).

**Esercizi per i più piccoli (1ª–2ª elementare)** richiedono nuovi tipi di input e contenuti:
- tracciare lettere e numeri col dito (canvas con guida e riconoscimento semplice del tratto);
- abbinare figura-colore, figura-parola, figura-lettera iniziale;
- «animali che iniziano per la lettera…»;
- contare oggetti, confrontare quantità, sequenze;
- **istruzioni vocali** (sintesi vocale o audio registrato) perché non sanno ancora leggere bene;
- sessioni brevi e feedback positivo e animato.

### 6.6 Contenuti e volume di esercizi

- Gli esercizi sono **generati** (come oggi), non scritti uno a uno: un generatore parametrico produce migliaia di varianti.
- **Obiettivo di volume** (da validare): un bambino che studia 20 minuti al giorno deve poter fare almeno **3 mesi** senza vedere due volte la stessa variante identica. Come ordine di grandezza: 20 min ≈ 25–40 esercizi/giorno, cioè 2.500–3.500 esercizi unici per materia e classe, ottenuti da molti tipi (20–40) con parametri ampi.
- **Anti-ripetizione**: l'app ricorda gli esercizi recenti per profilo e non li ripropone a breve distanza.
- **Qualità**: ogni generatore ha test automatici sulle risposte attese (come già avviene in `tests/`) e controllo di plausibilità per età.
- **Fonte dei contenuti**: generatori parametrici scritti nel codice per i contenuti numerici; per lingua/geografia/scienze serve una **banca di item** (domande, vocaboli, immagini) da curare. Eventuale generazione assistita da LLM con revisione umana (vedi rischi §11).
- **Licenze**: immagini, audio e testi devono avere licenza chiara; nessun contenuto di terzi senza permesso.

---

## 7. Modello dati (proposta)

Si passa da «un jsonb per utente» a tabelle relazionali. Il prefisso `mt_` evita collisioni nel database esistente. Tipi indicativi (Postgres).

```
mt_families
  id uuid pk, name text, created_at, timezone text default 'Europe/Berlin',
  reset_hour int default 4   -- ora di cambio «giorno» per XP giornalieri

mt_family_members            -- genitori (collegati a Neon Auth)
  family_id → mt_families, user_id text (Neon Auth), role text ('owner'|'parent'),
  display_name text, created_at, pk(family_id, user_id)

mt_family_invites            -- invito secondo genitore
  id, family_id, code_hash, expires_at, used_by, used_at

mt_children                  -- profili bambino: nessun dato personale oltre al minimo
  id uuid pk, family_id, nickname text, avatar text, grade int,
  birth_year int null, lang text, pin_hash text, created_at, archived_at

mt_devices                   -- dispositivi autorizzati per i bambini
  id, family_id, child_id null, token_hash, label, created_at, last_seen_at, revoked_at

mt_subjects / mt_curriculum  -- catalogo contenuti (può restare in codice nelle prime fasi)
  subject_code, grade, block_code, ...

mt_study_sessions
  id, child_id, subject_code, started_at, ended_at, active_seconds int, device_id

mt_attempts                  -- ogni esercizio svolto (event log)
  id, child_id, session_id, subject_code, grade, block_code,
  exercise_type, level, variant_seed, correct bool, attempt_no int,
  error_tag text null, duration_ms int, created_at

mt_xp_ledger                 -- ledger append-only: unica fonte degli XP
  id, child_id, delta int, source text
    ('exercise'|'lesson'|'lab'|'bonus'|'parent_adjust'|'redeem'|'expire'),
  ref_id uuid null, rule_id null, note text null,
  created_by text null (user_id genitore se manuale), created_at,
  idempotency_key text unique

mt_rules
  id, family_id, child_id null (null = tutta la famiglia),
  kind text ('daily_threshold'|'linear'|'weekly_threshold'|'cumulative'),
  params jsonb, reward_label text, reward_minutes int null,
  consumes_xp bool, active bool, created_by, updated_at

mt_goals                     -- obiettivi cumulativi con target
  id, family_id, child_id, label, target_xp int, reward_label, achieved_at null

mt_rewards                   -- premi maturati
  id, child_id, rule_id|goal_id, label, minutes int null,
  earned_at, valid_for_date date null, expires_at null,
  delivered_at null, delivered_by null

mt_audit_log
  id, family_id, actor_user_id, action text, details jsonb, created_at
```

Note di progetto:
- **`mt_xp_ledger` è append-only**: il saldo si calcola (o si mette in cache) dal ledger. Ogni assegnazione ha una `idempotency_key` per evitare doppi accrediti da retry o doppio tap.
- **Gli XP vengono scritti dal server** a partire da `mt_attempts` validati, non dal client. Il client invia l'esito, il server verifica (vedi §10).
- **Migrazione dal profilo esistente**: i progressi di `mathe_teacher_profiles` restano leggibili. Alla creazione della famiglia, l'utente esistente diventa genitore e può **importare** il vecchio progresso su un profilo bambino (XP storici come saldo iniziale «legacy», non spendibili).
- **Fuso orario e «giorno»**: gli XP giornalieri si contano nel fuso della famiglia con un cambio giorno configurabile (es. alle 4:00).
- Le colonne `birth_year` e `grade` servono ai contenuti; si usa **solo l'anno di nascita**, non la data completa, ed è facoltativa.

---

## 8. Architettura (cenni)

- **Auth**: Neon Auth resta per i genitori. Per i bambini si introduce una **sessione bambino** emessa dal server dopo PIN, legata al dispositivo autorizzato, con scadenza breve e **solo permessi di studio** (scrittura attempts, lettura dashboard propria).
- **API server-side per la valuta**: `POST /api/attempts` (riceve esito + seed, verifica, scrive attempt e accredita XP), `GET /api/child/today`, `GET/POST /api/rules`, `POST /api/rewards/:id/deliver`, ecc. Ogni route controlla ruolo e appartenenza alla famiglia.
- **Verifica degli esercizi lato server**: i generatori sono deterministici da `seed` e puri. Il server può **rigenerare** l'esercizio dal seed e **ricontrollare la risposta**. Questo evita di fidarsi del client senza dover custodire una banca di risposte.
- **Offline**: la PWA continua a funzionare, mettendo gli esiti in coda; gli XP diventano «spendibili» solo dopo la conferma del server.
- **Riuso massimo del codice esistente**: generatori, input, lezioni, `adaptive`, `schulaufgabe` restano; cambia il livello persistenza/XP e si aggiunge uno strato famiglia.

---

## 9. Sicurezza e privacy dei minori

I bambini sono utenti vulnerabili: la privacy è un requisito di prodotto, non un dettaglio. Il prodotto è rivolto a famiglie in Baviera (Germania) e dalla prima elementare: si applicano **GDPR** (in particolare art. 8, consenso per i minori) e le norme tedesche sulla protezione dei minori online. Questa sezione è una base di lavoro, **non una consulenza legale**: prima del rilascio serve una revisione da un esperto (domanda Q9).

### 9.1 Principi
1. **Minimizzazione**: per i bambini solo nickname, classe, avatar, lingua, risultati. Niente cognome, email, telefono, foto, posizione, data di nascita completa.
2. **Consenso del genitore** come condizione per creare un profilo bambino, registrato (chi, quando, versione dei testi).
3. **Nessun tracciamento a fini pubblicitari**, nessun profilo ceduto a terzi, nessuna pubblicità.
4. **Nessuna funzione social**: niente chat, niente classifiche pubbliche, niente contenuti generati visibili ad altri.
5. **Trasparenza**: informativa privacy in linguaggio semplice, DE/IT/EN, per i genitori; spiegazione breve e adatta all'età per i bambini.
6. **Controllo del genitore**: export e cancellazione dei dati di ogni bambino e dell'intera famiglia, già in parte presenti per l'account (`/api/account`), da estendere.

### 9.2 Misure tecniche
- **Autorizzazione per riga**: ogni query filtra per `family_id`; un bambino accede solo ai propri dati; un genitore solo alla propria famiglia. Test automatici dedicati (IDOR).
- **PIN bambino** salvato con hash e salt, con **rate limit** e blocco temporaneo dopo tentativi falliti; token dispositivo salvati solo come hash e revocabili.
- **Sessione bambino con permessi minimi** (nessun accesso a regole, a dati di altri figli, ai dati del genitore).
- **Ri-autenticazione per azioni sensibili**: modifica regole, assegnazione manuale di XP, cancellazione.
- **Analytics**: solo eventi di prodotto aggregati e anonimizzati, nessuno strumento terzo di tracking; nessun cookie non necessario; banner solo se serve davvero.
- **Dati in transito e a riposo cifrati** (HTTPS, Neon). **Segreti solo lato server**, mai nel client. Il sistema non registra dati personali nei log.
- **Retention**: cronologia dettagliata `mt_attempts` conservata per un periodo limitato (es. 24 mesi, da decidere), poi aggregata; cancellazione definitiva entro un termine dichiarato dopo l'eliminazione.
- **Trattamento di terzi**: elenco dei sub-processor (Vercel, Neon) nella privacy policy; scelta della regione dati dichiarata (UE, vedi Q9).
- **Moderazione dei contenuti**: i contenuti sono solo quelli del prodotto, non c'è input libero visibile ad altri. Se in futuro si usa un LLM per generare contenuti, i testi sono **pre-generati e rivisti**, non generati in tempo reale per i bambini.
- **Sicurezza della casa**: l'app non chiede ai bambini di fare acquisti; nessun pagamento passa da un profilo bambino.

### 9.3 Impatto sul design
- Il PIN genitore protegge le impostazioni quando il dispositivo è condiviso con il bambino.
- Gli avatar sono scelti da un catalogo, non caricati.
- I nickname dei bambini sono liberi ma non devono essere mostrati ad altri utenti di nessun tipo.

---

## 10. Anti-abuso dell'economia XP

Appena gli XP valgono tempo di Switch, i bambini hanno un incentivo a barare. Gli abusi realistici e le contromisure:

| Abuso | Contromisura |
|---|---|
| **Modificare il client** (DevTools, `localStorage`, richieste API) per auto-assegnarsi XP | XP calcolati **solo dal server**; il server **rigioca** l'esercizio dal seed e verifica la risposta; il client non invia mai «+N XP» |
| **Rigiocare lo stesso esercizio** o lo stesso seed | Anti-ripetizione per profilo: stessi seed/tipi non danno XP pieni a breve distanza; `idempotency_key` per evitare doppi accrediti |
| **Esercizi facili in loop** (sempre il livello 1) | Difficoltà adattiva già presente; XP decrescenti per tipo/livello già ripetuto nella giornata; **tetto giornaliero** di XP per tipo di esercizio e per blocco |
| **Rispondere a caso velocemente** | Tempo minimo plausibile per esercizio; tentativi troppo rapidi non accreditano XP; qualche errore consecutivo riduce la difficoltà e **sospende** il guadagno finché non c'è lettura della spiegazione |
| **Lasciare l'app aperta** per «fare minuti» | La valuta si basa su XP, non sul tempo; il tempo conta solo come **tempo attivo** con timeout di inattività |
| **Copiare le risposte da internet o da un fratello/genitore** | Varianti da seed generate per profilo; il genitore vede nella dashboard correttezza e tempi per esercizio per notare anomalie (es. 100% con tempi irrealistici) |
| **Usare materie facili per accumulare** | Tetto XP per materia al giorno e **bonus per varietà** (almeno 2 materie); il genitore può decidere quali materie contano per quale premio |
| **Indovinare il PIN genitore** o aprire le impostazioni | PIN con rate limit; ri-autenticazione per azioni sensibili; notifica ai genitori dopo tentativi falliti |
| **Accumulare credito per più giorni** | Credito giornaliero che **scade a fine giornata** (configurabile); tetti giornalieri e settimanali |
| **Usare un secondo dispositivo/profilo** per duplicare XP | XP legati al profilo bambino, non al dispositivo; un solo profilo attivo per volta; anomalie evidenziate |
| **Gonfiare gli XP con le funzioni nuove** (combo, bonus) | Combo e bonus influenzano solo i **punti di sessione**; la valuta ha un moltiplicatore massimo documentato (es. ×1,5) |

Altri principi:
- **Nessuna penalità** (XP mai tolti per errore), ma **il valore dell'azione ripetuta cala**: la risposta all'abuso è meno premio, non punizione.
- **Il genitore ha l'ultima parola**: può annullare un accredito sospetto (voce nel ledger, con motivo).
- Il sistema deve essere **spiegabile al bambino**: se un esercizio non dà XP pieni, l'app dice perché in una frase («oggi hai già fatto molti esercizi di questo tipo, prova un altro argomento!»).
- Misure da calibrare con dati reali di uso nella fase beta, non a tavolino.

---

## 11. Rischi e mitigazioni

| Rischio | Impatto | Mitigazione |
|---|---|---|
| Il costo di creazione dei contenuti per 6+ materie e 8+ classi è enorme | Alto | Roadmap per fasi; MVP solo matematica 5ª; priorità a generatori parametrici; contenuti per le elementari con item semplici |
| Pressione eccessiva sui bambini («studiare = pagare per giocare») | Medio | Tono positivo, nessuna punizione, il genitore regola intensità e premi; materiale chiaro per i genitori su come usarlo |
| Genitori che applicano regole troppo severe | Medio | Valori di partenza suggeriti, tetti ragionevoli, indicazioni d'uso nella guida |
| Qualità degli esercizi generati (errori, ambiguità) | Alto | Test automatici, revisione, segnalazione errori; per testi/lingue revisione umana |
| Contenuti generati da LLM con errori o inadatti | Alto | Solo pre-generazione con revisione; mai in tempo reale per bambini |
| Obblighi legali sui minori (GDPR, consenso) | Alto | Revisione legale prima del rilascio; minimizzazione dei dati |
| Complessità del modello ruoli | Medio | Semplificare: bambini come profili, non come account |
| Rotture di compatibilità di Next.js 16 | Basso | Leggere la documentazione inclusa in `node_modules` prima di scrivere codice |
| Un singolo sviluppatore con tempo limitato | Medio | MVP piccolo, fasi chiare, rilasci frequenti |

---

## 12. Metriche di successo

**Prodotto (per famiglia)**
- % di giorni con regola giornaliera raggiunta (obiettivo beta: ≥ 60% dei giorni).
- Minuti attivi di studio per bambino al giorno (obiettivo: 15–25).
- Ritenzione a 4 settimane: famiglie ancora attive.
- Tempo medio dall'apertura al primo XP guadagnato (basso = poca frizione).

**Qualità**
- % di esercizi segnalati come errati (< 0,5%).
- Ripetizione di varianti identiche in 30 giorni (< 5%).

**Risultato per la famiglia**
- Autovalutazione dei genitori: «lo schermo passivo del bambino è diminuito» (sondaggio breve in beta).
- Numero di discussioni sul tempo di gioco (qualitativo).

**Sicurezza**
- Zero accessi cross-famiglia nei test; zero XP accreditati senza una verifica server nei controlli a campione.

---

## 13. Roadmap a fasi

### Fase 0 — Fondamenta (prerequisito, ~2–3 settimane)
- Schema relazionale (famiglie, bambini, ledger, attempts), migrazione dal profilo esistente.
- Sessione bambino con PIN, ri-autenticazione genitore.
- API server-side per l'assegnazione XP con verifica del seed.
- Test di autorizzazione per famiglia.

### Fase 1 — **MVP «Famiglia + XP reali» (matematica 5ª)** ⭐
Un solo obiettivo: dimostrare che il meccanismo «prima studi, poi giochi» funziona in una famiglia vera (quella di Marco) con i contenuti che esistono già.

Incluso:
- Famiglia con 1–2 genitori e 1+ bambini, profili con PIN.
- Studio di **matematica 5ª** (contenuti esistenti) con XP accreditati dal server.
- **Una regola giornaliera** (15 min di studio ≈ 15 XP → 45 min di gioco, poi 1:1) e **obiettivi cumulativi** semplici (target XP → premio testuale).
- Credito giornaliero che scade a fine giornata; tetto giornaliero di XP.
- **Dashboard genitore base**: XP e tempo attivo (oggi/settimana), esercizi svolti, punti deboli (riuso analisi esistente), premi da consegnare.
- **Dashboard bambino**: barra di oggi, obiettivi dei genitori, livello e badge.
- Anti-abuso essenziale: server-side, seed, tempo minimo, tetti, anti-ripetizione.
- Privacy: minimizzazione, consenso genitore, export/cancellazione famiglia, informativa aggiornata.

Escluso dall'MVP: nuove materie e classi, input per i più piccoli, regole multiple e settimanali, riepiloghi via email, catalogo premi con richiesta/approvazione.

**Criterio di uscita MVP**: per almeno 3 settimane il bambino di prova usa l'app in modo autonomo 5 giorni su 7 e il genitore conferma che gli XP spendibili corrispondono ai minuti concessi senza discrepanze o abusi evidenti.

### Fase 2 — Economia completa (~3–4 settimane)
- Regole multiple (lineari, settimanali), tetti per materia, bonus costanza e varietà.
- Più genitori con cronologia modifiche, aggiustamenti manuali di XP.
- Riepilogo settimanale per i genitori; dashboard con trend.
- Più volume di esercizi di matematica 5ª (target del §6.6).

### Fase 3 — Volume e prima espansione di materie (~6–8 settimane)
- Tedesco e Inglese per la 5ª–6ª (banche di item e generatori).
- Selezione delle materie «valide» per i premi.
- Rivisitazione della landing e del posizionamento.

### Fase 4 — Scuola primaria (1ª–4ª) (~8–12 settimane)
- Nuovi input: tracciamento col dito, abbinamenti figure/colori/lettere, drag&drop, istruzioni vocali.
- Matematica, Tedesco, HSA per 1ª–4ª.
- Modalità «con il genitore» per la 1ª elementare.

### Fase 5 — Gymnasium esteso e classi superiori
- Natur und Technik, Geografia, altre materie e classi, secondo domanda e risorse.
- Catalogo premi con richiesta/approvazione; più dispositivi; eventuali integrazioni con strumenti di controllo del tempo di schermo.

> Le durate sono stime di massima per un singolo sviluppatore e vanno riviste dopo l'MVP.

---

## 14. Domande aperte

Da risolvere (con il proprietario del prodotto, Marco) prima o durante la Fase 0/1.

**Economia**
- **Q1.** *(Risolta nel modello, da tarare con i dati.)* Gli XP sono calibrati sul tempo: 1 XP ≈ 1 minuto di studio; 15 min → 45 min di gioco, poi 1:1. Resta da misurare il tempo reale per tipo di esercizio e classe per fissare gli XP di ciascuno.
- **Q2.** *(Decisione provvisoria, da riconfermare.)* Sotto i 15 minuti di studio il gioco è **proporzionale** (10 min → 30 min) e il credito giornaliero **scade ogni sera**.
- **Q3.** Gli XP si **consumano** quando si riscatta un premio o si accumulano soltanto? (Il giocattolo a 1.000 XP «costa» XP o è solo una soglia?)
- **Q4.** Il fine settimana vale diversamente (es. più minuti di gioco il sabato)?
- **Q5.** Se il bambino non raggiunge la soglia, cosa fa l'app? Solo mostrare il saldo, o anche avvisare i genitori?

**Contenuti**
- **Q6.** Quali classi e materie servono davvero **prima**? Per il bambino di Marco: continuare la matematica 5ª e aggiungere tedesco? Quali sono i curricula ufficiali di riferimento per ogni materia (LehrplanPLUS)?
- **Q7.** Per le materie di testo (tedesco, inglese, geografia, HSA, Natur und Technik): chi scrive e rivede le banche di item? Si accetta l'uso di LLM con revisione umana?
- **Q8.** Le istruzioni vocali per 1ª–2ª: sintesi vocale del browser (gratuita, qualità variabile) o audio registrato/prodotto?

**Account, legale e prodotto**
- **Q9.** Revisione legale GDPR/minori: chi la fa e quando? Regione dati UE su Neon e Vercel?
- **Q10.** Il prodotto resta **gratuito** e personale per la famiglia di Marco o si apre a più famiglie? Questo cambia la priorità di privacy, onboarding e costi.
- **Q11.** I bambini usano l'app su dispositivi propri (tablet) o condivisi con i genitori? Influenza PIN e sessioni.
- **Q12.** Serve il supporto per due famiglie in una stessa casa (es. genitori separati, ognuno con la propria famiglia sullo stesso bambino)?
- **Q13.** Il nome dell'app («Mathe Teacher», provvisorio) resta, visto che non è più solo matematica?
- **Q14.** Vogliamo un'integrazione futura con strumenti che controllano davvero lo schermo (Switch, Family Link, Screen Time) o l'app resta solo «portinaio informativo»?

---

## 15. Appendice — Mappatura tra idea e requisiti

| Frase di Marco | Dove nel PRD |
|---|---|
| «15 min di studio → 45 min di gioco, poi 1 min per 1 min; XP da tarare» | §6.2 modello di conversione, §13 MVP |
| «account famiglia: papà, mamma, ogni bambino» | §6.1, §7, US §5.1 |
| «i genitori vedono tempo, cosa hanno studiato, dove sbagliano» | §6.3, §6.4 |
| «i genitori settano regole e goals» | §6.2, US §5.3 |
| «i bambini studiano e basta, vedono dashboard e goal» | §6.1, §6.4 |
| «materie: matematica, tedesco, N&T, inglese, geografia» | §6.5, §13 |
| «dalla 1ª elementare: scrivere lettere col dito, match figure e colori» | §6.5 |
| «molti ma molti più esercizi» | §6.6 |
