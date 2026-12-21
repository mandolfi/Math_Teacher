// Blocco 5.3.1 — Multiplikation und Division ganzer Zahlen (LehrplanPLUS, ca. 20 Std.)
// Testi originali DE/IT/EN; termini tedeschi sempre visibili anche in IT/EN.
import { t, type Block } from "../types.ts";

export const block531: Block = {
  code: "5.3.1",
  nameDe: "Multiplikation und Division ganzer Zahlen",
  hours: 20,
  short: t(
    "Schriftlich mal und geteilt, Teilbarkeit und Primzahlen, Vorzeichen, Potenzen — und geschickt zählen mit dem Baumdiagramm.",
    "Moltiplicazione e divisione in colonna, divisibilità e numeri primi, segni, potenze — e contare con astuzia con il Baumdiagramm.",
    "Column multiplication and division, divisibility and primes, signs, powers — and counting cleverly with a tree diagram (Baumdiagramm)."
  ),
  available: true,
  labTitle: t("Die Primzahlen-Fabrik", "Fabbrica dei numeri primi", "The prime factory"),
  labXp: 70,
  labGoal: t(
    "Zerlege 3 Zahlen Schritt für Schritt in Primfaktoren, sage bei 2 Baumdiagrammen die Gesamtzahl der Möglichkeiten voraus, bevor du sie aufdeckst, und knacke dann eine Zahl bis 1.000 mit höchstens 3 Fehlern. Schaffst du alle 3 Runden, gibt es 70 XP.",
    "Scomponi 3 numeri passo dopo passo in fattori primi, prevedi il totale delle possibilità in 2 Baumdiagramm prima di rivelarlo, poi risolvi un numero fino a 1.000 con al massimo 3 errori. Se superi tutti e 3 i round, guadagni 70 XP.",
    "Split 3 numbers step by step into prime factors, predict the total number of possibilities in 2 tree diagrams (Baumdiagramm) before revealing it, then crack a number up to 1.000 with at most 3 mistakes. Clear all 3 rounds to earn 70 XP."
  ),
  prerequisites: ["5.1.2"],
  lessons: [
    {
      id: "531-schriftlich-mal-geteilt",
      minutes: 15,
      title: t(
        "Schriftlich multiplizieren und dividieren",
        "Moltiplicare e dividere in colonna (schriftlich)",
        "Column multiplication and division (schriftlich)"
      ),
      hook: t(
        "24 Klassen mit je 28 Kindern: Wie viele Kinder sind das? Im Kopf ist das mühsam — schriftlich geht es Stelle für Stelle. Und ein Überschlag verrät dir vorher, ob dein Ergebnis überhaupt stimmen kann.",
        "24 classi con 28 bambini ciascuna: quanti bambini sono? A mente è faticoso — in colonna (schriftlich) si fa posizione per posizione. E una stima (Überschlag) ti dice prima se il risultato può essere giusto.",
        "24 classes with 28 children each: how many children is that? In your head it's hard work — in columns (schriftlich) you go place by place. And an estimate (Überschlag) tells you beforehand whether your result can be right at all."
      ),
      explain: [
        t(
          "Beim schriftlichen Multiplizieren zerlegst du eine Zahl in ihre Stellenwerte: 47 · 6 heißt 40 · 6 + 7 · 6. Jede Stelle wird einzeln multipliziert, der Übertrag wandert zur nächsten Stelle — er darf nie verloren gehen.",
          "Nella moltiplicazione in colonna scomponi un numero nei suoi valori posizionali: 47 · 6 significa 40 · 6 + 7 · 6. Ogni posizione si moltiplica da sola e il riporto (Übertrag) passa alla posizione successiva — non deve mai perdersi.",
          "In column multiplication you split a number into its place values: 47 · 6 means 40 · 6 + 7 · 6. Each place is multiplied on its own and the carry (Übertrag) moves to the next place — it must never get lost."
        ),
        t(
          "Beim schriftlichen Dividieren fragst du Stelle für Stelle: Wie oft passt der Teiler hinein? 936 : 8 — die 8 passt 1-mal in 9, dann 1-mal in 13, dann 7-mal in 56. Ergebnis: 117. Die Probe 117 · 8 = 936 beweist es.",
          "Nella divisione in colonna chiedi posizione per posizione: quante volte ci sta il divisore? 936 : 8 — l'8 sta 1 volta nel 9, poi 1 volta nel 13, poi 7 volte nel 56. Risultato: 117. La prova (Probe) 117 · 8 = 936 lo dimostra.",
          "In column division you ask place by place: how many times does the divisor fit? 936 : 8 — 8 fits 1 time into 9, then 1 time into 13, then 7 times into 56. Result: 117. The check (Probe) 117 · 8 = 936 proves it."
        ),
        t(
          "Vor jeder schriftlichen Rechnung steht der Überschlag: Runde beide Zahlen grob und rechne im Kopf. 47 · 6 ≈ 50 · 6 = 300. Kommt schriftlich 282 heraus, passt das. Kommt 2.820 heraus, hast du eine Null zu viel — der Überschlag fängt den Fehler.",
          "Prima di ogni calcolo in colonna viene la stima (Überschlag): arrotonda entrambi i numeri e calcola a mente. 47 · 6 ≈ 50 · 6 = 300. Se in colonna viene 282, va bene. Se viene 2.820, hai uno zero di troppo — la stima scopre l'errore.",
          "Before every column calculation comes the estimate (Überschlag): round both numbers roughly and calculate in your head. 47 · 6 ≈ 50 · 6 = 300. If the column gives 282, that fits. If it gives 2.820, you have one zero too many — the estimate catches the mistake."
        ),
      ],
      terms: [
        { de: "Überschlag", gloss: t("Grobe Kopfrechnung zur Kontrolle.", "Calcolo approssimato a mente per controllare.", "Rough mental calculation as a check.") },
        { de: "Übertrag", gloss: t("Was bei 10 oder mehr zur nächsten Stelle wandert.", "Ciò che passa alla posizione successiva quando si arriva a 10 o più.", "What moves to the next place when you reach 10 or more.") },
        { de: "Probe", gloss: t("Gegenrechnung, die das Ergebnis beweist.", "Calcolo inverso che dimostra il risultato.", "Reverse calculation that proves the result.") },
      ],
      animation: [
        {
          caption: t(
            "Zuerst der Überschlag: 47 · 6 ist ungefähr 50 · 6 = 300. Das Ergebnis muss also in der Nähe von 300 liegen.",
            "Prima la stima (Überschlag): 47 · 6 è circa 50 · 6 = 300. Il risultato deve quindi stare vicino a 300.",
            "First the estimate (Überschlag): 47 · 6 is about 50 · 6 = 300. So the result must be near 300."
          ),
          visual: { kind: "term", expr: "47 · 6 ≈ 50 · 6 = 300", highlight: "≈ 50 · 6" },
        },
        {
          caption: t(
            "Jetzt schriftlich: 47 · 6. Rechne von rechts: 7 · 6 = 42 — schreibe 2, Übertrag 4.",
            "Ora in colonna: 47 · 6. Calcola da destra: 7 · 6 = 42 — scrivi 2, riporto (Übertrag) 4.",
            "Now in columns: 47 · 6. Work from the right: 7 · 6 = 42 — write 2, carry (Übertrag) 4."
          ),
          visual: { kind: "column", a: 47, b: 6, op: "·", note: "7 · 6 = 42 → 2, Übertrag 4" },
        },
        {
          caption: t(
            "Dann die Zehner: 4 · 6 = 24, plus Übertrag 4 macht 28. Also 47 · 6 = 282 — nah an den geschätzten 300, das passt!",
            "Poi le decine: 4 · 6 = 24, più il riporto 4 fa 28. Quindi 47 · 6 = 282 — vicino ai 300 stimati, va bene!",
            "Then the tens: 4 · 6 = 24, plus the carry 4 makes 28. So 47 · 6 = 282 — close to the estimated 300, that fits!"
          ),
          visual: { kind: "column", a: 47, b: 6, op: "·", result: 282 },
        },
        {
          caption: t(
            "Dividieren geht umgekehrt: 936 : 8. Die 8 passt 1-mal in 9 (Rest 1), 1-mal in 13 (Rest 5), 7-mal in 56.",
            "La divisione va al contrario: 936 : 8. L'8 sta 1 volta nel 9 (resto 1), 1 volta nel 13 (resto 5), 7 volte nel 56.",
            "Division goes the other way: 936 : 8. 8 fits 1 time into 9 (remainder 1), 1 time into 13 (remainder 5), 7 times into 56."
          ),
          visual: { kind: "column", a: 936, b: 8, op: ":", note: "9:8=1 · 13:8=1 · 56:8=7" },
        },
        {
          caption: t(
            "Ergebnis 117. Probe: 117 · 8 = 936. Stimmt — schriftlich rechnen heißt: zerlegen, Übertrag mitnehmen, mit Überschlag und Probe kontrollieren.",
            "Risultato 117. Prova (Probe): 117 · 8 = 936. Giusto — calcolare in colonna significa: scomporre, portare il riporto, controllare con stima e prova.",
            "Result 117. Check (Probe): 117 · 8 = 936. Correct — column calculation means: split up, take the carry along, check with estimate and reverse calculation."
          ),
          visual: { kind: "column", a: 936, b: 8, op: ":", result: 117 },
        },
      ],
      example: {
        question: t("Berechne schriftlich: 248 · 6. Mache zuerst einen Überschlag.", "Calcola in colonna: 248 · 6. Prima fai una stima (Überschlag).", "Calculate in columns: 248 · 6. Make an estimate (Überschlag) first."),
        steps: [
          t("Überschlag: 248 · 6 ≈ 250 · 6 = 1.500. Das Ergebnis liegt also knapp unter 1.500.", "Stima: 248 · 6 ≈ 250 · 6 = 1.500. Il risultato sta quindi poco sotto 1.500.", "Estimate: 248 · 6 ≈ 250 · 6 = 1.500. So the result is just below 1.500."),
          t("Stelle für Stelle: 8 · 6 = 48 (8 schreiben, Übertrag 4), 4 · 6 + 4 = 28 (8 schreiben, Übertrag 2), 2 · 6 + 2 = 14.", "Posizione per posizione: 8 · 6 = 48 (scrivi 8, riporto 4), 4 · 6 + 4 = 28 (scrivi 8, riporto 2), 2 · 6 + 2 = 14.", "Place by place: 8 · 6 = 48 (write 8, carry 4), 4 · 6 + 4 = 28 (write 8, carry 2), 2 · 6 + 2 = 14."),
          t("248 · 6 = 1.488. Das passt zum Überschlag 1.500 — Kontrolle bestanden.", "248 · 6 = 1.488. È vicino alla stima 1.500 — controllo superato.", "248 · 6 = 1.488. That fits the estimate 1.500 — check passed."),
        ],
      },
      mistake: t(
        "„47 · 6 = 242.“ Hier wurde der Übertrag vergessen: 7 · 6 = 42, die 4 muss zu den Zehnern wandern. Richtig ist 282 — und der Überschlag ≈ 300 hätte den Fehler sofort verraten.",
        "«47 · 6 = 242.» Qui è stato dimenticato il riporto: 7 · 6 = 42, il 4 deve passare alle decine. Il risultato giusto è 282 — e la stima ≈ 300 avrebbe scoperto subito l'errore.",
        "'47 · 6 = 242.' The carry was forgotten here: 7 · 6 = 42, the 4 must move to the tens. The correct result is 282 — and the estimate ≈ 300 would have revealed the mistake at once."
      ),
      remember: [
        t("Erst Überschlag, dann schriftlich rechnen, dann vergleichen.", "Prima la stima (Überschlag), poi il calcolo in colonna, poi il confronto.", "Estimate first, then column calculation, then compare."),
        t("Der Übertrag wandert immer zur nächsten Stelle — nie vergessen.", "Il riporto (Übertrag) passa sempre alla posizione successiva — non dimenticarlo mai.", "The carry (Übertrag) always moves to the next place — never forget it."),
        t("Division kontrollierst du mit der Probe: Quotient · Teiler = Ausgangszahl.", "La divisione si controlla con la prova (Probe): quoziente · divisore = numero di partenza.", "Check division with the Probe: quotient · divisor = starting number."),
      ],
      check: {
        question: t("Welcher Überschlag passt zu 49 · 8?", "Quale stima (Überschlag) va bene per 49 · 8?", "Which estimate (Überschlag) fits 49 · 8?"),
        options: ["49 · 8 ≈ 40 · 8 = 320", "49 · 8 ≈ 50 · 8 = 400", "49 · 8 ≈ 50 · 10 = 500", "49 · 8 ≈ 5 · 8 = 40"],
        answer: 1,
        explain: t("49 ist fast 50, also 49 · 8 ≈ 50 · 8 = 400. Genauer: 49 · 8 = 392.", "49 è quasi 50, quindi 49 · 8 ≈ 50 · 8 = 400. Più esattamente: 49 · 8 = 392.", "49 is almost 50, so 49 · 8 ≈ 50 · 8 = 400. Exactly: 49 · 8 = 392."),
      },
    },
    {
      id: "531-teilbarkeit-primzahlen",
      minutes: 15,
      title: t(
        "Teilbarkeit, Primzahlen und Primfaktorzerlegung",
        "Divisibilità (Teilbarkeit), numeri primi (Primzahlen) e scomposizione (Primfaktorzerlegung)",
        "Divisibility (Teilbarkeit), primes (Primzahlen) and prime factorisation (Primfaktorzerlegung)"
      ),
      hook: t(
        "Ist 4.716 durch 3 teilbar? Du musst nicht dividieren — die Quersumme verrät es in Sekunden. Und jede Zahl lässt sich in Primzahlen zerlegen, ihre „Atome“.",
        "4.716 è divisibile per 3? Non devi fare la divisione — la somma delle cifre (Quersumme) lo rivela in pochi secondi. E ogni numero si scompone in numeri primi, i suoi «atomi».",
        "Is 4.716 divisible by 3? You don't need to divide — the digit sum (Quersumme) reveals it in seconds. And every number splits into primes, its 'atoms'."
      ),
      explain: [
        t(
          "Für 2, 5 und 10 zählt nur die letzte Ziffer: gerade Endziffer → durch 2 teilbar; Endziffer 0 oder 5 → durch 5 teilbar; Endziffer 0 → durch 10 teilbar. 4.716 endet auf 6, also ist es durch 2 teilbar, aber nicht durch 5 oder 10.",
          "Per 2, 5 e 10 conta solo l'ultima cifra: cifra finale pari → divisibile per 2; cifra finale 0 o 5 → divisibile per 5; cifra finale 0 → divisibile per 10. 4.716 finisce con 6, quindi è divisibile per 2, ma non per 5 o 10.",
          "For 2, 5 and 10 only the last digit counts: even last digit → divisible by 2; last digit 0 or 5 → divisible by 5; last digit 0 → divisible by 10. 4.716 ends in 6, so it is divisible by 2, but not by 5 or 10."
        ),
        t(
          "Für 3 zählt die Quersumme, also die Summe aller Ziffern: 4 + 7 + 1 + 6 = 18. Ist die Quersumme durch 3 teilbar, ist es die ganze Zahl auch — 18 ist es, also ist 4.716 durch 3 teilbar. Die letzte Ziffer allein sagt bei der 3 gar nichts!",
          "Per il 3 conta la Quersumme, cioè la somma di tutte le cifre: 4 + 7 + 1 + 6 = 18. Se la Quersumme è divisibile per 3, lo è anche tutto il numero — 18 lo è, quindi 4.716 è divisibile per 3. L'ultima cifra da sola, per il 3, non dice niente!",
          "For 3 the Quersumme counts, the sum of all digits: 4 + 7 + 1 + 6 = 18. If the Quersumme is divisible by 3, so is the whole number — 18 is, so 4.716 is divisible by 3. The last digit alone tells you nothing for 3!"
        ),
        t(
          "Eine Primzahl hat genau zwei Teiler: 1 und sich selbst — 2, 3, 5, 7, 11, 13 … Die 1 ist keine Primzahl. Jede andere Zahl zerlegst du in Primfaktoren, bis nur noch Primzahlen übrig sind: 60 = 2 · 2 · 3 · 5. Das ist die Primfaktorzerlegung — sie ist (bis auf die Reihenfolge) immer dieselbe.",
          "Un numero primo (Primzahl) ha esattamente due divisori: 1 e se stesso — 2, 3, 5, 7, 11, 13… L'1 non è primo. Ogni altro numero si scompone in fattori primi finché restano solo primi: 60 = 2 · 2 · 3 · 5. Questa è la Primfaktorzerlegung — è sempre la stessa (a parte l'ordine).",
          "A prime (Primzahl) has exactly two divisors: 1 and itself — 2, 3, 5, 7, 11, 13 … 1 is not prime. Every other number splits into prime factors until only primes remain: 60 = 2 · 2 · 3 · 5. That is the Primfaktorzerlegung — it is always the same (apart from the order)."
        ),
      ],
      terms: [
        { de: "Quersumme", gloss: t("Summe aller Ziffern einer Zahl.", "Somma di tutte le cifre di un numero.", "Sum of all digits of a number.") },
        { de: "Primzahl", gloss: t("Genau zwei Teiler: 1 und sie selbst.", "Esattamente due divisori: 1 e se stesso.", "Exactly two divisors: 1 and itself.") },
        { de: "Primfaktorzerlegung", gloss: t("Zahl als Produkt von Primzahlen schreiben.", "Scrivere un numero come prodotto di primi.", "Writing a number as a product of primes.") },
      ],
      animation: [
        {
          caption: t(
            "Teilbar durch 3? Quersumme von 4.716: 4 + 7 + 1 + 6 = 18. 18 ist durch 3 teilbar — also ist 4.716 es auch.",
            "Divisibile per 3? Quersumme di 4.716: 4 + 7 + 1 + 6 = 18. 18 è divisibile per 3 — quindi anche 4.716.",
            "Divisible by 3? Quersumme of 4.716: 4 + 7 + 1 + 6 = 18. 18 is divisible by 3 — so 4.716 is too."
          ),
          visual: { kind: "term", expr: "4 + 7 + 1 + 6 = 18", highlight: "18", note: "Quersumme" },
        },
        {
          caption: t(
            "Jetzt zerlegen wir 60. Erster Schritt: 60 = 6 · 10. Aber 6 und 10 sind keine Primzahlen — weiter zerlegen!",
            "Ora scomponiamo 60. Primo passo: 60 = 6 · 10. Ma 6 e 10 non sono primi — continua a scomporre!",
            "Now we split 60. First step: 60 = 6 · 10. But 6 and 10 are not prime — keep splitting!"
          ),
          visual: { kind: "tree", root: { label: "60", children: [{ label: "6" }, { label: "10" }] } },
        },
        {
          caption: t(
            "6 = 2 · 3 und 10 = 2 · 5. Jetzt stehen unten nur Primzahlen: 2, 3, 2, 5.",
            "6 = 2 · 3 e 10 = 2 · 5. Ora in fondo ci sono solo numeri primi: 2, 3, 2, 5.",
            "6 = 2 · 3 and 10 = 2 · 5. Now only primes stand at the bottom: 2, 3, 2, 5."
          ),
          visual: {
            kind: "tree",
            root: {
              label: "60",
              children: [
                { label: "6", children: [{ label: "2" }, { label: "3" }] },
                { label: "10", children: [{ label: "2" }, { label: "5" }] },
              ],
            },
          },
        },
        {
          caption: t(
            "Fertig: 60 = 2 · 2 · 3 · 5. Egal, wie du anfängst (60 = 4 · 15 oder 60 = 5 · 12) — am Ende stehen immer dieselben Primfaktoren.",
            "Fatto: 60 = 2 · 2 · 3 · 5. Non importa come inizi (60 = 4 · 15 o 60 = 5 · 12) — alla fine ci sono sempre gli stessi fattori primi.",
            "Done: 60 = 2 · 2 · 3 · 5. However you start (60 = 4 · 15 or 60 = 5 · 12) — the same prime factors always end up at the bottom."
          ),
          visual: { kind: "term", expr: "60 = 2 · 2 · 3 · 5", highlight: "2 · 2 · 3 · 5" },
        },
        {
          caption: t(
            "Kurzform mit Potenz: 60 = 2² · 3 · 5. Die 2 kommt zweimal vor. Kontrolle: 4 · 3 · 5 = 60. Stimmt!",
            "Forma breve con potenza: 60 = 2² · 3 · 5. Il 2 compare due volte. Controllo: 4 · 3 · 5 = 60. Giusto!",
            "Short form with a power: 60 = 2² · 3 · 5. The 2 appears twice. Check: 4 · 3 · 5 = 60. Correct!"
          ),
          visual: { kind: "term", expr: "60 = 2² · 3 · 5", note: "4 · 3 · 5 = 60" },
        },
      ],
      example: {
        question: t("Ist 735 durch 3 und durch 5 teilbar? Zerlege 735 in Primfaktoren.", "735 è divisibile per 3 e per 5? Scomponi 735 in fattori primi.", "Is 735 divisible by 3 and by 5? Split 735 into prime factors."),
        steps: [
          t("Endziffer 5 → durch 5 teilbar. Quersumme 7 + 3 + 5 = 15, und 15 ist durch 3 teilbar → auch durch 3 teilbar.", "Cifra finale 5 → divisibile per 5. Quersumme 7 + 3 + 5 = 15, e 15 è divisibile per 3 → divisibile anche per 3.", "Last digit 5 → divisible by 5. Quersumme 7 + 3 + 5 = 15, and 15 is divisible by 3 → divisible by 3 as well."),
          t("Zerlegen: 735 = 3 · 245 = 3 · 5 · 49 = 3 · 5 · 7 · 7.", "Scomposizione: 735 = 3 · 245 = 3 · 5 · 49 = 3 · 5 · 7 · 7.", "Splitting: 735 = 3 · 245 = 3 · 5 · 49 = 3 · 5 · 7 · 7."),
          t("Alle Faktoren sind Primzahlen, also fertig: 735 = 3 · 5 · 7². Kontrolle: 3 · 5 · 49 = 735.", "Tutti i fattori sono primi, quindi è finito: 735 = 3 · 5 · 7². Controllo: 3 · 5 · 49 = 735.", "All factors are prime, so we're done: 735 = 3 · 5 · 7². Check: 3 · 5 · 49 = 735."),
        ],
      },
      mistake: t(
        "„16 ist durch 3 teilbar, es endet auf 6.“ Falsch! Bei der 3 zählt nicht die letzte Ziffer, sondern die Quersumme: 1 + 6 = 7, nicht durch 3 teilbar. Umgekehrt ist 111 durch 3 teilbar (Quersumme 3), obwohl es auf 1 endet.",
        "«16 è divisibile per 3, finisce con 6.» Falso! Per il 3 non conta l'ultima cifra, ma la Quersumme: 1 + 6 = 7, non divisibile per 3. Al contrario 111 è divisibile per 3 (Quersumme 3), anche se finisce con 1.",
        "'16 is divisible by 3, it ends in 6.' Wrong! For 3 the last digit doesn't count, the Quersumme does: 1 + 6 = 7, not divisible by 3. Conversely, 111 is divisible by 3 (Quersumme 3) even though it ends in 1."
      ),
      remember: [
        t("2, 5, 10: letzte Ziffer anschauen. 3: Quersumme bilden.", "2, 5, 10: guarda l'ultima cifra. 3: calcola la Quersumme.", "2, 5, 10: look at the last digit. 3: form the Quersumme."),
        t("Primzahl = genau zwei Teiler. Die 1 ist keine Primzahl.", "Numero primo = esattamente due divisori. L'1 non è primo.", "Prime = exactly two divisors. 1 is not prime."),
        t("Primfaktorzerlegung: weiter zerlegen, bis nur Primzahlen übrig sind.", "Primfaktorzerlegung: continua a scomporre finché restano solo primi.", "Primfaktorzerlegung: keep splitting until only primes remain."),
      ],
      check: {
        question: t("Welche Zahl ist durch 3 teilbar?", "Quale numero è divisibile per 3?", "Which number is divisible by 3?"),
        options: ["214", "315", "406", "511"],
        answer: 1,
        explain: t("Quersummen: 214 → 7, 315 → 9, 406 → 10, 511 → 7. Nur 9 ist durch 3 teilbar, also ist 315 durch 3 teilbar.", "Quersumme: 214 → 7, 315 → 9, 406 → 10, 511 → 7. Solo 9 è divisibile per 3, quindi 315 è divisibile per 3.", "Quersummen: 214 → 7, 315 → 9, 406 → 10, 511 → 7. Only 9 is divisible by 3, so 315 is divisible by 3."),
      },
    },
    {
      id: "531-vorzeichen-potenzen",
      minutes: 15,
      title: t(
        "Vorzeichen bei Mal und Geteilt — und Potenzen",
        "Segni (Vorzeichen) in moltiplicazione e divisione — e potenze (Potenzen)",
        "Signs (Vorzeichen) in multiplication and division — and powers (Potenzen)"
      ),
      hook: t(
        "Warum ist (−4) · (−3) = +12 und nicht −12? Und was bedeutet die kleine Zahl oben bei 2³? Beides sind kurze Schreibweisen mit klaren Regeln.",
        "Perché (−4) · (−3) = +12 e non −12? E cosa significa il numerino in alto in 2³? Sono entrambe scritture brevi con regole chiare.",
        "Why is (−4) · (−3) = +12 and not −12? And what does the little number at the top of 2³ mean? Both are short notations with clear rules."
      ),
      explain: [
        t(
          "Vorzeichenregel bei Mal und Geteilt: Gleiche Vorzeichen ergeben plus, verschiedene ergeben minus. Also (−4) · (−3) = +12, aber (−4) · 3 = −12. Genauso bei Geteilt: (−12) : (−3) = +4, aber 12 : (−3) = −4. Rechne erst die Beträge, entscheide dann das Vorzeichen.",
          "Regola dei segni (Vorzeichenregel) in moltiplicazione e divisione: segni uguali danno più, segni diversi danno meno. Quindi (−4) · (−3) = +12, ma (−4) · 3 = −12. Uguale nella divisione: (−12) : (−3) = +4, ma 12 : (−3) = −4. Prima calcola i valori assoluti (Betrag), poi decidi il segno.",
          "Sign rule (Vorzeichenregel) for multiplication and division: same signs give plus, different signs give minus. So (−4) · (−3) = +12, but (−4) · 3 = −12. The same for division: (−12) : (−3) = +4, but 12 : (−3) = −4. Calculate the Beträge first, then decide the sign."
        ),
        t(
          "Eine Potenz ist eine Kurzschrift für Malnehmen mit sich selbst: 2³ = 2 · 2 · 2 = 8. Die große Zahl unten heißt Basis, die kleine oben Exponent — er zählt, wie oft die Basis als Faktor steht. 2³ ist nicht 2 · 3!",
          "Una potenza (Potenz) è una scrittura breve per moltiplicare un numero per se stesso: 2³ = 2 · 2 · 2 = 8. Il numero grande in basso si chiama Basis (base), quello piccolo in alto Exponent (esponente) — conta quante volte la base è un fattore. 2³ non è 2 · 3!",
          "A power (Potenz) is shorthand for multiplying a number by itself: 2³ = 2 · 2 · 2 = 8. The big number below is the Basis (base), the small one above the Exponent — it counts how often the base appears as a factor. 2³ is not 2 · 3!"
        ),
        t(
          "Zehnerpotenzen sind besonders einfach: 10² = 100, 10³ = 1.000, 10⁴ = 10.000 — der Exponent zählt die Nullen. Und die Quadratzahlen bis 20² solltest du kennen: 11² = 121, 12² = 144, 15² = 225, 20² = 400.",
          "Le potenze di dieci (Zehnerpotenzen) sono facilissime: 10² = 100, 10³ = 1.000, 10⁴ = 10.000 — l'esponente conta gli zeri. E i quadrati fino a 20² dovresti conoscerli: 11² = 121, 12² = 144, 15² = 225, 20² = 400.",
          "Powers of ten (Zehnerpotenzen) are especially easy: 10² = 100, 10³ = 1.000, 10⁴ = 10.000 — the exponent counts the zeros. And you should know the squares up to 20²: 11² = 121, 12² = 144, 15² = 225, 20² = 400."
        ),
      ],
      terms: [
        { de: "Vorzeichenregel", gloss: t("Gleich → plus, verschieden → minus (bei · und :).", "Uguali → più, diversi → meno (in · e :).", "Same → plus, different → minus (for · and :).") },
        { de: "Potenz", gloss: t("Basis hoch Exponent, z. B. 2³ = 8.", "Basis alla Exponent, per es. 2³ = 8.", "Basis to the Exponent, e.g. 2³ = 8.") },
        { de: "Zehnerpotenz", gloss: t("10² = 100, 10³ = 1.000 — Exponent zählt Nullen.", "10² = 100, 10³ = 1.000 — l'esponente conta gli zeri.", "10² = 100, 10³ = 1.000 — exponent counts zeros.") },
      ],
      animation: [
        {
          caption: t(
            "Gleiche Vorzeichen → plus: (−4) · (−3) = +12. Verschiedene Vorzeichen → minus: (−4) · 3 = −12.",
            "Segni uguali → più: (−4) · (−3) = +12. Segni diversi → meno: (−4) · 3 = −12.",
            "Same signs → plus: (−4) · (−3) = +12. Different signs → minus: (−4) · 3 = −12."
          ),
          visual: { kind: "term", expr: "(−4) · (−3) = +12", highlight: "+12" },
        },
        {
          caption: t(
            "2³ heißt: Die 2 steht dreimal als Faktor da. 2 · 2 · 2 = 8 — nicht 2 · 3 = 6!",
            "2³ significa: il 2 sta tre volte come fattore. 2 · 2 · 2 = 8 — non 2 · 3 = 6!",
            "2³ means: 2 appears three times as a factor. 2 · 2 · 2 = 8 — not 2 · 3 = 6!"
          ),
          visual: { kind: "power", base: 2, exp: 3, expand: true },
        },
        {
          caption: t(
            "Zehnerpotenz: 10³ = 10 · 10 · 10 = 1.000. Drei Nullen — genau so viele, wie der Exponent sagt.",
            "Potenza di dieci (Zehnerpotenz): 10³ = 10 · 10 · 10 = 1.000. Tre zeri — esattamente quanti ne dice l'esponente.",
            "Power of ten (Zehnerpotenz): 10³ = 10 · 10 · 10 = 1.000. Three zeros — exactly as many as the exponent says."
          ),
          visual: { kind: "power", base: 10, exp: 3, expand: true },
        },
        {
          caption: t(
            "Quadratzahlen wachsen schnell: 10² = 100, aber 20² = 400 — doppelte Seite, vierfacher Wert.",
            "I quadrati crescono in fretta: 10² = 100, ma 20² = 400 — lato doppio, valore quadruplo.",
            "Squares grow fast: 10² = 100, but 20² = 400 — double the side, four times the value."
          ),
          visual: {
            kind: "bars",
            items: [
              { label: "10²", value: 100, tone: "a" },
              { label: "15²", value: 225, tone: "c" },
              { label: "20²", value: 400, tone: "b" },
            ],
          },
        },
        {
          caption: t(
            "Auch negative Basen gehen: (−2)³ = (−2) · (−2) · (−2) = −8. Drei Minuszeichen: minus mal minus wird plus, mal minus wird wieder minus.",
            "Anche le basi negative vanno bene: (−2)³ = (−2) · (−2) · (−2) = −8. Tre segni meno: meno per meno fa più, per meno fa di nuovo meno.",
            "Negative bases work too: (−2)³ = (−2) · (−2) · (−2) = −8. Three minus signs: minus times minus makes plus, times minus makes minus again."
          ),
          visual: { kind: "term", expr: "(−2)³ = (−2) · (−2) · (−2) = −8", highlight: "−8" },
        },
      ],
      example: {
        question: t("Berechne (−7) · (−8) und 4³.", "Calcola (−7) · (−8) e 4³.", "Calculate (−7) · (−8) and 4³."),
        steps: [
          t("Beträge: 7 · 8 = 56. Gleiche Vorzeichen (minus mal minus) → plus. Also (−7) · (−8) = +56.", "Valori assoluti: 7 · 8 = 56. Segni uguali (meno per meno) → più. Quindi (−7) · (−8) = +56.", "Beträge: 7 · 8 = 56. Same signs (minus times minus) → plus. So (−7) · (−8) = +56."),
          t("Potenz ausschreiben: 4³ = 4 · 4 · 4.", "Scrivi la potenza per esteso: 4³ = 4 · 4 · 4.", "Write the power out: 4³ = 4 · 4 · 4."),
          t("4 · 4 = 16, 16 · 4 = 64. Also 4³ = 64 (nicht 4 · 3 = 12).", "4 · 4 = 16, 16 · 4 = 64. Quindi 4³ = 64 (non 4 · 3 = 12).", "4 · 4 = 16, 16 · 4 = 64. So 4³ = 64 (not 4 · 3 = 12)."),
        ],
      },
      mistake: t(
        "Zwei Klassiker: „2³ = 6“ (Basis mal Exponent — falsch, es ist 2 · 2 · 2 = 8) und „(−3) · (−5) = −15“ (falsch, minus mal minus ergibt plus: +15).",
        "Due classici: «2³ = 6» (base per esponente — falso, è 2 · 2 · 2 = 8) e «(−3) · (−5) = −15» (falso, meno per meno dà più: +15).",
        "Two classics: '2³ = 6' (base times exponent — wrong, it is 2 · 2 · 2 = 8) and '(−3) · (−5) = −15' (wrong, minus times minus gives plus: +15)."
      ),
      remember: [
        t("Bei · und :: gleich → plus, verschieden → minus.", "In · e :: uguali → più, diversi → meno.", "For · and :: same → plus, different → minus."),
        t("Potenz: Exponent zählt die Faktoren, nicht „mal Exponent“.", "Potenza: l'esponente conta i fattori, non «per l'esponente».", "Power: the exponent counts the factors, not 'times the exponent'."),
        t("10⁴ = 10.000: Der Exponent zählt die Nullen. Quadrate bis 20² = 400 kennen.", "10⁴ = 10.000: l'esponente conta gli zeri. Conosci i quadrati fino a 20² = 400.", "10⁴ = 10.000: the exponent counts the zeros. Know the squares up to 20² = 400."),
      ],
      check: {
        question: t("Was ist (−6) · (−9)?", "Quanto fa (−6) · (−9)?", "What is (−6) · (−9)?"),
        options: ["−54", "+54", "−15", "+15"],
        answer: 1,
        explain: t("Beträge: 6 · 9 = 54. Minus mal minus ergibt plus: (−6) · (−9) = +54.", "Valori assoluti: 6 · 9 = 54. Meno per meno dà più: (−6) · (−9) = +54.", "Beträge: 6 · 9 = 54. Minus times minus gives plus: (−6) · (−9) = +54."),
      },
    },
    {
      id: "531-zaehlprinzip-gleichungen",
      minutes: 15,
      title: t(
        "Zählprinzip, Baumdiagramm und Gleichungen",
        "Principio di conteggio (Zählprinzip), Baumdiagramm ed equazioni (Gleichungen)",
        "Counting principle (Zählprinzip), tree diagram (Baumdiagramm) and equations (Gleichungen)"
      ),
      hook: t(
        "3 T-Shirts, 4 Hosen, 2 Mützen: Wie viele Outfits gibt es? 3 + 4 + 2 = 9 ist falsch — es sind 24. Warum, zeigt das Baumdiagramm.",
        "3 magliette, 4 pantaloni, 2 cappelli: quanti outfit ci sono? 3 + 4 + 2 = 9 è sbagliato — sono 24. Il perché lo mostra il Baumdiagramm (diagramma ad albero).",
        "3 T-shirts, 4 pairs of trousers, 2 hats: how many outfits are there? 3 + 4 + 2 = 9 is wrong — there are 24. The Baumdiagramm (tree diagram) shows why."
      ),
      explain: [
        t(
          "Zählprinzip: Wenn du nacheinander auswählst, multiplizierst du die Anzahlen der Möglichkeiten. Für jedes der 3 T-Shirts gibt es 4 Hosen, also 3 · 4 = 12 Kombinationen — und zu jeder noch 2 Mützen: 12 · 2 = 24. Addieren wäre falsch, weil jede Wahl mit jeder anderen kombiniert werden kann.",
          "Zählprinzip (principio di conteggio): quando scegli una cosa dopo l'altra, moltiplichi i numeri delle possibilità. Per ognuna delle 3 magliette ci sono 4 pantaloni, quindi 3 · 4 = 12 combinazioni — e per ognuna ancora 2 cappelli: 12 · 2 = 24. Sommare sarebbe sbagliato, perché ogni scelta si combina con ogni altra.",
          "Zählprinzip (counting principle): when you choose one thing after another, you multiply the numbers of possibilities. For each of the 3 T-shirts there are 4 pairs of trousers, so 3 · 4 = 12 combinations — and for each of those, 2 hats: 12 · 2 = 24. Adding would be wrong, because every choice combines with every other."
        ),
        t(
          "Das Baumdiagramm zeichnet alle Wege: Vom Start gehen 3 Äste (T-Shirts), von jedem Ast 4 Äste (Hosen). Die Blätter am Ende sind die Kombinationen: 3 · 4 = 12 Blätter. Der Baum beweist das Zählprinzip — du kannst die Blätter zählen.",
          "Il Baumdiagramm disegna tutte le strade: dalla partenza escono 3 rami (magliette), da ogni ramo 4 rami (pantaloni). Le foglie alla fine sono le combinazioni: 3 · 4 = 12 foglie. L'albero dimostra lo Zählprinzip — puoi contare le foglie.",
          "The Baumdiagramm draws all the paths: 3 branches leave the start (T-shirts), and 4 branches leave each of those (trousers). The leaves at the end are the combinations: 3 · 4 = 12 leaves. The tree proves the Zählprinzip — you can count the leaves."
        ),
        t(
          "Gleichungen mit Mal und Geteilt löst du rückwärts: 6 · x = 42 → x = 42 : 6 = 7. x : 5 = 9 → x = 9 · 5 = 45. Vorsicht bei 36 : x = 6: Hier ist x der Teiler, also x = 36 : 6 = 6 — nicht 36 · 6! Die Probe entscheidet immer: Setze x ein und prüfe, ob die Gleichung stimmt.",
          "Le equazioni con moltiplicazione e divisione si risolvono al contrario: 6 · x = 42 → x = 42 : 6 = 7. x : 5 = 9 → x = 9 · 5 = 45. Attenzione con 36 : x = 6: qui x è il divisore, quindi x = 36 : 6 = 6 — non 36 · 6! La prova (Probe) decide sempre: sostituisci x e controlla se l'equazione è vera.",
          "Equations with multiplication and division are solved backwards: 6 · x = 42 → x = 42 : 6 = 7. x : 5 = 9 → x = 9 · 5 = 45. Careful with 36 : x = 6: here x is the divisor, so x = 36 : 6 = 6 — not 36 · 6! The Probe always decides: put x in and check whether the equation holds."
        ),
      ],
      terms: [
        { de: "Zählprinzip", gloss: t("Möglichkeiten multiplizieren, nicht addieren.", "Moltiplicare le possibilità, non sommarle.", "Multiply possibilities, don't add them.") },
        { de: "Baumdiagramm", gloss: t("Alle Wege als Äste zeichnen; Blätter = Kombinationen.", "Disegnare tutte le strade come rami; foglie = combinazioni.", "Draw all paths as branches; leaves = combinations.") },
        { de: "Gleichung", gloss: t("Zwei Seiten sind gleich; x finden und Probe machen.", "Due lati uguali; trova x e fai la prova (Probe).", "Two sides are equal; find x and do the Probe.") },
      ],
      animation: [
        {
          caption: t(
            "2 T-Shirts (A, B) und je 3 Hosen (1, 2, 3). Der Baum zeigt alle Wege — zähle die Blätter: 6 Kombinationen.",
            "2 magliette (A, B) e 3 pantaloni ciascuna (1, 2, 3). L'albero mostra tutte le strade — conta le foglie: 6 combinazioni.",
            "2 T-shirts (A, B) and 3 pairs of trousers each (1, 2, 3). The tree shows all paths — count the leaves: 6 combinations."
          ),
          visual: {
            kind: "tree",
            root: {
              label: "Start",
              children: [
                { label: "A", children: [{ label: "A1" }, { label: "A2" }, { label: "A3" }] },
                { label: "B", children: [{ label: "B1" }, { label: "B2" }, { label: "B3" }] },
              ],
            },
          },
        },
        {
          caption: t(
            "Zählprinzip: 2 · 3 = 6 — multiplizieren, nicht 2 + 3 = 5. Mit Mützen: 3 T-Shirts · 4 Hosen · 2 Mützen = 24 Outfits.",
            "Zählprinzip: 2 · 3 = 6 — moltiplicare, non 2 + 3 = 5. Con i cappelli: 3 magliette · 4 pantaloni · 2 cappelli = 24 outfit.",
            "Zählprinzip: 2 · 3 = 6 — multiply, not 2 + 3 = 5. With hats: 3 T-shirts · 4 trousers · 2 hats = 24 outfits."
          ),
          visual: { kind: "term", expr: "3 · 4 · 2 = 24", highlight: "24" },
        },
        {
          caption: t(
            "Gleichung 6 · x = 42: Rückwärts rechnen, also teilen. x = 42 : 6 = 7. Probe: 6 · 7 = 42 ✓",
            "Equazione 6 · x = 42: calcola al contrario, cioè dividi. x = 42 : 6 = 7. Prova: 6 · 7 = 42 ✓",
            "Equation 6 · x = 42: work backwards, so divide. x = 42 : 6 = 7. Probe: 6 · 7 = 42 ✓"
          ),
          visual: { kind: "term", expr: "6 · x = 42  →  x = 42 : 6 = 7", highlight: "x = 42 : 6" },
        },
        {
          caption: t(
            "Gleichung x : 5 = 9: x wurde durch 5 geteilt, also rückwärts mal 5. x = 9 · 5 = 45. Probe: 45 : 5 = 9 ✓",
            "Equazione x : 5 = 9: x è stato diviso per 5, quindi al contrario per 5. x = 9 · 5 = 45. Prova: 45 : 5 = 9 ✓",
            "Equation x : 5 = 9: x was divided by 5, so backwards times 5. x = 9 · 5 = 45. Probe: 45 : 5 = 9 ✓"
          ),
          visual: { kind: "term", expr: "x : 5 = 9  →  x = 9 · 5 = 45", highlight: "x = 9 · 5" },
        },
        {
          caption: t(
            "Die gefährliche Form: 36 : x = 6. x ist der Teiler! Wie oft passt x in 36? x = 36 : 6 = 6. Probe: 36 : 6 = 6 ✓ — nicht x = 36 · 6.",
            "La forma pericolosa: 36 : x = 6. x è il divisore! Quante volte sta x in 36? x = 36 : 6 = 6. Prova: 36 : 6 = 6 ✓ — non x = 36 · 6.",
            "The dangerous form: 36 : x = 6. x is the divisor! How many times does x fit into 36? x = 36 : 6 = 6. Probe: 36 : 6 = 6 ✓ — not x = 36 · 6."
          ),
          visual: { kind: "term", expr: "36 : x = 6  →  x = 36 : 6 = 6", highlight: "36 : x" },
        },
      ],
      example: {
        question: t("Ein Eisstand hat 4 Sorten, 3 Waffeln und 2 Toppings. Wie viele verschiedene Eis gibt es? Löse auch: 48 : x = 8.", "Una gelateria ha 4 gusti, 3 cialde e 2 topping. Quanti gelati diversi ci sono? Risolvi anche: 48 : x = 8.", "An ice-cream stand has 4 flavours, 3 cones and 2 toppings. How many different ice creams are there? Also solve: 48 : x = 8."),
        steps: [
          t("Zählprinzip: erst Sorte mal Waffel: 4 · 3 = 12 Kombinationen.", "Zählprinzip: prima gusto per cialda: 4 · 3 = 12 combinazioni.", "Zählprinzip: flavour times cone first: 4 · 3 = 12 combinations."),
          t("Jede davon mit 2 Toppings: 12 · 2 = 24 verschiedene Eis. (Nicht 4 + 3 + 2 = 9!)", "Ognuna con 2 topping: 12 · 2 = 24 gelati diversi. (Non 4 + 3 + 2 = 9!)", "Each of those with 2 toppings: 12 · 2 = 24 different ice creams. (Not 4 + 3 + 2 = 9!)"),
          t("48 : x = 8 → x ist der Teiler: x = 48 : 8 = 6. Probe: 48 : 6 = 8 ✓", "48 : x = 8 → x è il divisore: x = 48 : 8 = 6. Prova: 48 : 6 = 8 ✓", "48 : x = 8 → x is the divisor: x = 48 : 8 = 6. Probe: 48 : 6 = 8 ✓"),
        ],
      },
      mistake: t(
        "„36 : x = 6, also x = 36 · 6 = 216.“ Falsch! Probe: 36 : 216 ist nicht 6. Bei a : x = b ist x der Teiler, also x = a : b. Genauso falsch: Outfits addieren statt multiplizieren (3 + 4 + 2 statt 3 · 4 · 2).",
        "«36 : x = 6, quindi x = 36 · 6 = 216.» Falso! Prova: 36 : 216 non fa 6. In a : x = b, x è il divisore, quindi x = a : b. Altrettanto sbagliato: sommare gli outfit invece di moltiplicare (3 + 4 + 2 invece di 3 · 4 · 2).",
        "'36 : x = 6, so x = 36 · 6 = 216.' Wrong! Probe: 36 : 216 is not 6. In a : x = b, x is the divisor, so x = a : b. Equally wrong: adding outfits instead of multiplying (3 + 4 + 2 instead of 3 · 4 · 2)."
      ),
      remember: [
        t("Zählprinzip: Möglichkeiten multiplizieren, nie addieren.", "Zählprinzip: moltiplica le possibilità, mai sommarle.", "Zählprinzip: multiply possibilities, never add them."),
        t("Im Baumdiagramm sind die Blätter die Kombinationen.", "Nel Baumdiagramm le foglie sono le combinazioni.", "In the Baumdiagramm, the leaves are the combinations."),
        t("Gleichungen rückwärts lösen — und immer die Probe machen. a : x = b → x = a : b.", "Risolvi le equazioni al contrario — e fai sempre la prova (Probe). a : x = b → x = a : b.", "Solve equations backwards — and always do the Probe. a : x = b → x = a : b."),
      ],
      check: {
        question: t("Löse die Gleichung: 36 : x = 6.", "Risolvi l'equazione: 36 : x = 6.", "Solve the equation: 36 : x = 6."),
        options: ["x = 216", "x = 6", "x = 30", "x = 42"],
        answer: 1,
        explain: t("x ist der Teiler: x = 36 : 6 = 6. Probe: 36 : 6 = 6 ✓. x = 36 · 6 wäre der typische Fehler.", "x è il divisore: x = 36 : 6 = 6. Prova: 36 : 6 = 6 ✓. x = 36 · 6 sarebbe l'errore tipico.", "x is the divisor: x = 36 : 6 = 6. Probe: 36 : 6 = 6 ✓. x = 36 · 6 would be the typical mistake."),
      },
    },
  ],
};
