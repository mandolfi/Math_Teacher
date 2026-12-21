// Blocco 5.1.2 — Addition und Subtraktion ganzer Zahlen (LehrplanPLUS, ca. 18 Std.)
// Testi originali DE/IT/EN; termini scolastici in tedesco, notazione tedesca.
import { t, type Block } from "../types.ts";

export const block512: Block = {
  code: "5.1.2",
  nameDe: "Addition und Subtraktion ganzer Zahlen",
  hours: 18,
  available: true,
  short: t(
    "Schriftlich rechnen, Plus und Minus mit Vorzeichen, Gleichungen rückwärts lösen — und warum Minus minus plus wird.",
    "Calcolo in colonna, più e meno con i segni, equazioni al contrario — e perché meno meno fa più.",
    "Column calculation, plus and minus with signs, solving equations backwards — and why minus minus makes plus."
  ),
  labTitle: t("Das Bankkonto", "Il conto in banca", "The bank account"),
  labXp: 60,
  labGoal: t(
    "Führe ein Konto über 3 Runden: Sage nach jeder Buchung den neuen Kontostand voraus — auch wenn er negativ wird, eine ganze Woche lang, und wenn Schulden erlassen werden. Schaffst du alle 3 Runden, gibt es 60 XP.",
    "Gestisci un conto per 3 round: prevedi il nuovo saldo dopo ogni movimento — anche quando diventa negativo, per un'intera settimana, e quando un debito viene cancellato. Se superi tutti e 3 i round, guadagni 60 XP.",
    "Run an account for 3 rounds: predict the new balance after every booking — even when it goes negative, for a whole week, and when debts are cancelled. Clear all 3 rounds to earn 60 XP."
  ),
  prerequisites: ["5.1.1"],
  lessons: [
    {
      id: "512-schriftlich",
      minutes: 14,
      title: t(
        "Schriftlich addieren und subtrahieren",
        "Addizioni e sottrazioni in colonna (schriftlich)",
        "Column addition and subtraction (schriftlich)"
      ),
      hook: t(
        "Ein Fahrrad kostet 4.728 €, ein E-Bike für deine Eltern 3.965 € dazu. Im Kopf wird das wackelig — schriftlich, Stelle für Stelle, ist es ein Kinderspiel.",
        "Una bici costa 4.728 €, una e-bike per i tuoi genitori altri 3.965 €. A mente è traballante — in colonna (schriftlich), posizione per posizione, è un gioco da ragazzi.",
        "A bike costs 4.728 €, an e-bike for your parents another 3.965 €. In your head that's shaky — in columns (schriftlich), place by place, it's child's play."
      ),
      explain: [
        t(
          "Beim schriftlichen Rechnen schreibst du die Zahlen Stelle unter Stelle: Einer unter Einer, Zehner unter Zehner, Hunderter unter Hunderter. Dann rechnest du von rechts nach links — eine Stelle nach der anderen, nie alles auf einmal.",
          "Nel calcolo in colonna scrivi i numeri posizione sotto posizione: unità sotto unità, decine sotto decine, centinaia sotto centinaia. Poi calcoli da destra a sinistra — una posizione alla volta, mai tutto insieme.",
          "In column calculation you write the numbers place under place: ones under ones, tens under tens, hundreds under hundreds. Then you calculate from right to left — one place at a time, never everything at once."
        ),
        t(
          "Wird eine Stelle 10 oder mehr, schreibst du nur die Einerziffer hin und nimmst 1 als Übertrag zur nächsten Stelle mit. Bei 4.728 + 3.965 sind die Einer 8 + 5 = 13: 3 hinschreiben, 1 übertragen. Diese kleine 1 ist der häufigste Fehler im ganzen Block — vergiss sie nie.",
          "Se una posizione fa 10 o più, scrivi solo la cifra delle unità e porti 1 come Übertrag (riporto) alla posizione successiva. In 4.728 + 3.965 le unità sono 8 + 5 = 13: scrivi 3, riporti 1. Quel piccolo 1 è l'errore più frequente di tutto il blocco — non dimenticarlo mai.",
          "If a place makes 10 or more, you write only the ones digit and carry 1 (Übertrag) to the next place. In 4.728 + 3.965 the ones are 8 + 5 = 13: write 3, carry 1. That little 1 is the most common mistake in the whole block — never forget it."
        ),
        t(
          "Beim Subtrahieren ist es umgekehrt: Ist die obere Ziffer zu klein, borgst du dir 1 von der nächsten Stelle. Bei 5.204 − 2.768 kannst du von 4 Einern keine 8 wegnehmen — also borgst du einen Zehner. Steht dort eine 0, geht das Borgen über die 0 hinweg zur nächsten Stelle. Am Ende hilft die Probe: Differenz + Subtrahend muss den Minuend ergeben.",
          "Nella sottrazione è il contrario: se la cifra sopra è troppo piccola, prendi in prestito 1 dalla posizione successiva. In 5.204 − 2.768 da 4 unità non puoi togliere 8 — quindi prendi in prestito una decina. Se lì c'è uno 0, il prestito passa sopra lo zero. Alla fine aiuta la Probe (prova): differenza + sottraendo deve dare il minuendo.",
          "Subtraction works the other way: if the top digit is too small, you borrow 1 from the next place. In 5.204 − 2.768 you cannot take 8 from 4 ones — so you borrow a ten. If there is a 0 there, the borrowing goes across the zero. At the end, the Probe (check) helps: difference + subtrahend must give the minuend."
        ),
      ],
      terms: [
        { de: "Übertrag", gloss: t("Die 1, die zur nächsten Stelle wandert.", "L'1 che passa alla posizione successiva (riporto).", "The 1 that moves to the next place (carry).") },
        { de: "Minuend und Subtrahend", gloss: t("Bei a − b: a ist der Minuend, b der Subtrahend.", "In a − b: a è il minuendo, b il sottraendo.", "In a − b: a is the minuend, b the subtrahend.") },
        { de: "Differenz", gloss: t("Das Ergebnis einer Subtraktion.", "Il risultato di una sottrazione.", "The result of a subtraction.") },
      ],
      animation: [
        {
          caption: t(
            "4.728 + 3.965, Stelle unter Stelle. Wir rechnen von rechts nach links.",
            "4.728 + 3.965, posizione sotto posizione. Calcoliamo da destra a sinistra.",
            "4.728 + 3.965, place under place. We calculate from right to left."
          ),
          visual: { kind: "column", a: 4728, b: 3965, op: "+" },
        },
        {
          caption: t(
            "Einer: 8 + 5 = 13. Schreibe 3, Übertrag 1 zu den Zehnern.",
            "Unità: 8 + 5 = 13. Scrivi 3, Übertrag (riporto) 1 alle decine.",
            "Ones: 8 + 5 = 13. Write 3, carry (Übertrag) 1 to the tens."
          ),
          visual: { kind: "column", a: 4728, b: 3965, op: "+", note: "8 + 5 = 13 → 3, Übertrag 1" },
        },
        {
          caption: t(
            "Zehner: 2 + 6 + 1 (Übertrag) = 9. Kein neuer Übertrag.",
            "Decine: 2 + 6 + 1 (riporto) = 9. Nessun nuovo riporto.",
            "Tens: 2 + 6 + 1 (carry) = 9. No new carry."
          ),
          visual: { kind: "column", a: 4728, b: 3965, op: "+", note: "2 + 6 + 1 = 9" },
        },
        {
          caption: t(
            "Hunderter: 7 + 9 = 16. Schreibe 6, Übertrag 1. Tausender: 4 + 3 + 1 = 8.",
            "Centinaia: 7 + 9 = 16. Scrivi 6, riporto 1. Migliaia: 4 + 3 + 1 = 8.",
            "Hundreds: 7 + 9 = 16. Write 6, carry 1. Thousands: 4 + 3 + 1 = 8."
          ),
          visual: { kind: "column", a: 4728, b: 3965, op: "+", note: "7 + 9 = 16 → 6, Übertrag 1" },
        },
        {
          caption: t(
            "Ergebnis: 8.693. Probe: 8.693 − 3.965 = 4.728 ✓",
            "Risultato: 8.693. Probe (prova): 8.693 − 3.965 = 4.728 ✓",
            "Result: 8.693. Probe (check): 8.693 − 3.965 = 4.728 ✓"
          ),
          visual: { kind: "column", a: 4728, b: 3965, op: "+", result: 8693 },
        },
      ],
      example: {
        question: t(
          "Rechne schriftlich: 6.315 − 2.478",
          "Calcola in colonna: 6.315 − 2.478",
          "Calculate in columns: 6.315 − 2.478"
        ),
        steps: [
          t(
            "Einer: 5 − 8 geht nicht, also 1 Zehner borgen: 15 − 8 = 7. Die Zehnerstelle wird dadurch 0.",
            "Unità: 5 − 8 non si può, quindi prendi in prestito una decina: 15 − 8 = 7. La posizione delle decine diventa 0.",
            "Ones: 5 − 8 doesn't work, so borrow one ten: 15 − 8 = 7. The tens place becomes 0."
          ),
          t(
            "Zehner: 0 − 7 geht nicht, also 1 Hunderter borgen: 10 − 7 = 3. Hunderter: Aus 3 wurde 2, also borgen: 12 − 4 = 8.",
            "Decine: 0 − 7 non si può, quindi prendi in prestito un centinaio: 10 − 7 = 3. Centinaia: il 3 è diventato 2, quindi prestito: 12 − 4 = 8.",
            "Tens: 0 − 7 doesn't work, so borrow one hundred: 10 − 7 = 3. Hundreds: the 3 became 2, so borrow: 12 − 4 = 8."
          ),
          t(
            "Tausender: Aus 6 wurde 5, also 5 − 2 = 3. Ergebnis: 3.837. Probe: 3.837 + 2.478 = 6.315 ✓",
            "Migliaia: il 6 è diventato 5, quindi 5 − 2 = 3. Risultato: 3.837. Probe: 3.837 + 2.478 = 6.315 ✓",
            "Thousands: the 6 became 5, so 5 − 2 = 3. Result: 3.837. Probe: 3.837 + 2.478 = 6.315 ✓"
          ),
        ],
      },
      mistake: t(
        "Übertrag vergessen: Wer bei 4.728 + 3.965 jede Stelle einzeln rechnet und die Überträge wegwirft, bekommt 7.683 — fast 1.000 zu wenig. Jede Stelle über 9 schickt eine 1 zur nächsten Stelle. Diese 1 gehört dazu!",
        "Dimenticare il riporto: chi in 4.728 + 3.965 calcola ogni posizione da sola e butta via i riporti ottiene 7.683 — quasi 1.000 in meno. Ogni posizione sopra 9 manda un 1 alla successiva. Quell'1 ne fa parte!",
        "Forgetting the carry: if you calculate each place of 4.728 + 3.965 on its own and throw the carries away, you get 7.683 — almost 1.000 too little. Every place over 9 sends a 1 to the next place. That 1 belongs there!"
      ),
      remember: [
        t("Stelle unter Stelle, von rechts nach links rechnen.", "Posizione sotto posizione, calcola da destra a sinistra.", "Place under place, calculate from right to left."),
        t("Stelle über 9? Einerziffer hinschreiben, 1 als Übertrag mitnehmen.", "Posizione sopra 9? Scrivi la cifra delle unità, porta 1 come Übertrag.", "Place over 9? Write the ones digit, carry 1 as Übertrag."),
        t("Obere Ziffer zu klein? 1 von der nächsten Stelle borgen — auch über eine 0 hinweg.", "Cifra sopra troppo piccola? Prendi in prestito 1 dalla posizione successiva — anche sopra uno 0.", "Top digit too small? Borrow 1 from the next place — even across a 0."),
      ],
      check: {
        question: t("Was ist 3.456 + 2.789?", "Quanto fa 3.456 + 2.789?", "What is 3.456 + 2.789?"),
        options: ["5.135", "6.245", "6.135", "5.245"],
        answer: 1,
        explain: t(
          "Einer 6 + 9 = 15 (5, Übertrag 1), Zehner 5 + 8 + 1 = 14 (4, Übertrag 1), Hunderter 4 + 7 + 1 = 12 (2, Übertrag 1), Tausender 3 + 2 + 1 = 6. Also 6.245.",
          "Unità 6 + 9 = 15 (5, riporto 1), decine 5 + 8 + 1 = 14 (4, riporto 1), centinaia 4 + 7 + 1 = 12 (2, riporto 1), migliaia 3 + 2 + 1 = 6. Quindi 6.245.",
          "Ones 6 + 9 = 15 (5, carry 1), tens 5 + 8 + 1 = 14 (4, carry 1), hundreds 4 + 7 + 1 = 12 (2, carry 1), thousands 3 + 2 + 1 = 6. So 6.245."
        ),
      },
    },
    {
      id: "512-vorzeichen-konto",
      minutes: 15,
      title: t(
        "Guthaben und Schulden: Plus und Minus mit Vorzeichen",
        "Guthaben e Schulden: più e meno con i segni",
        "Guthaben and Schulden: plus and minus with signs"
      ),
      hook: t(
        "Auf deinem Konto sind 30 €. Dann werden 45 € abgebucht. Ist dein Konto jetzt kaputt? Nein — du hast 15 € Schulden. Genau dafür gibt es negative Zahlen.",
        "Sul tuo conto ci sono 30 €. Poi vengono addebitati 45 €. Il conto è rotto? No — hai 15 € di Schulden (debiti). I numeri negativi esistono proprio per questo.",
        "Your account has 30 €. Then 45 € are taken out. Is your account broken? No — you have 15 € of Schulden (debts). That is exactly what negative numbers are for."
      ),
      explain: [
        t(
          "Das Konto ist das beste Bild für ganze Zahlen: Guthaben ist plus, Schulden sind minus. 30 € Guthaben heißt +30, 15 € Schulden heißt −15. Auf der Zahlengeraden geht es mit Guthaben nach rechts, mit Schulden nach links — die Null ist der Punkt, an dem du niemandem etwas schuldest.",
          "Il conto è l'immagine migliore per i numeri interi: Guthaben (credito) è più, Schulden (debiti) sono meno. 30 € di credito significa +30, 15 € di debiti significa −15. Sulla retta, con il credito vai a destra, con i debiti a sinistra — lo zero è il punto in cui non devi niente a nessuno.",
          "The account is the best picture for integers: Guthaben (credit) is plus, Schulden (debts) are minus. 30 € of credit means +30, 15 € of debts means −15. On the number line, credit moves you right, debts move you left — zero is the point where you owe nobody anything."
        ),
        t(
          "Jetzt die Rechenzeichen: Eine negative Zahl addieren heißt, Schulden kommen dazu — es geht nach links. 7 + (−4) = 7 − 4 = 3. Eine negative Zahl subtrahieren heißt, Schulden werden weggenommen — es geht nach rechts. 7 − (−4) = 7 + 4 = 11. Darum gilt: Plus minus wird minus, minus minus wird plus.",
          "Ora i segni di operazione: addizionare un numero negativo significa che arrivano debiti — si va a sinistra. 7 + (−4) = 7 − 4 = 3. Sottrarre un numero negativo significa che i debiti vengono tolti — si va a destra. 7 − (−4) = 7 + 4 = 11. Perciò: più meno fa meno, meno meno fa più.",
          "Now the operation signs: adding a negative number means debts arrive — you move left. 7 + (−4) = 7 − 4 = 3. Subtracting a negative number means debts are taken away — you move right. 7 − (−4) = 7 + 4 = 11. That is why: plus minus makes minus, minus minus makes plus."
        ),
        t(
          "Wichtig: Das Vorzeichen gehört zur Zahl, das Rechenzeichen sagt, was du tust. In 7 − (−4) ist das erste Minus das Rechenzeichen, das zweite das Vorzeichen der Zahl −4. Die Klammer trennt die beiden, damit sie nicht zusammenstoßen. Zwei gleiche Zeichen hintereinander werden plus, zwei verschiedene werden minus.",
          "Importante: il Vorzeichen (segno) appartiene al numero, il Rechenzeichen (segno di operazione) dice cosa fai. In 7 − (−4) il primo meno è l'operazione, il secondo è il segno del numero −4. La parentesi li separa, così non si scontrano. Due segni uguali di fila fanno più, due diversi fanno meno.",
          "Important: the Vorzeichen (sign) belongs to the number, the Rechenzeichen (operation sign) says what you do. In 7 − (−4) the first minus is the operation, the second is the sign of the number −4. The bracket separates them so they don't collide. Two equal signs in a row make plus, two different ones make minus."
        ),
      ],
      terms: [
        { de: "Guthaben", gloss: t("Geld, das dir gehört: plus auf dem Konto.", "Soldi tuoi: più sul conto (credito).", "Money that is yours: plus on the account (credit).") },
        { de: "Schulden", gloss: t("Geld, das du schuldest: minus auf dem Konto.", "Soldi che devi: meno sul conto (debiti).", "Money you owe: minus on the account (debts).") },
        { de: "Vorzeichen", gloss: t("Das + oder − direkt an einer Zahl.", "Il + o − attaccato a un numero (segno).", "The + or − directly on a number (sign).") },
      ],
      animation: [
        {
          caption: t(
            "Dein Konto: 30 € Guthaben, also +30.",
            "Il tuo conto: 30 € di Guthaben (credito), cioè +30.",
            "Your account: 30 € Guthaben (credit), that is +30."
          ),
          visual: { kind: "account", balance: 30, min: -60, max: 60 },
        },
        {
          caption: t(
            "45 € werden abgebucht: 30 + (−45) = −15. Jetzt hast du 15 € Schulden.",
            "Vengono addebitati 45 €: 30 + (−45) = −15. Ora hai 15 € di Schulden (debiti).",
            "45 € are taken out: 30 + (−45) = −15. Now you have 15 € of Schulden (debts)."
          ),
          visual: { kind: "account", balance: -15, change: -45, min: -60, max: 60 },
        },
        {
          caption: t(
            "Die Bank erlässt dir 20 € Schulden: −15 − (−20) = −15 + 20 = +5. Schulden weg heißt: Es geht nach rechts!",
            "La banca ti cancella 20 € di debiti: −15 − (−20) = −15 + 20 = +5. Debiti via significa: si va a destra!",
            "The bank cancels 20 € of your debts: −15 − (−20) = −15 + 20 = +5. Debts gone means: you move right!"
          ),
          visual: { kind: "account", balance: 5, change: 20, min: -60, max: 60 },
        },
        {
          caption: t(
            "Die Regel dahinter: − (−3) wird zu + 3. Also 5 − (−3) = 5 + 3 = 8.",
            "La regola dietro: − (−3) diventa + 3. Quindi 5 − (−3) = 5 + 3 = 8.",
            "The rule behind it: − (−3) becomes + 3. So 5 − (−3) = 5 + 3 = 8."
          ),
          visual: { kind: "term", expr: "5 − (−3) = 5 + 3 = 8", highlight: "− (−3)" },
        },
        {
          caption: t(
            "Und umgekehrt: + (−4) wird zu − 4. Also 7 + (−4) = 3, aber 7 − (−4) = 11. Das erste Zeichen entscheidet!",
            "E al contrario: + (−4) diventa − 4. Quindi 7 + (−4) = 3, ma 7 − (−4) = 11. Decide il primo segno!",
            "And the other way: + (−4) becomes − 4. So 7 + (−4) = 3, but 7 − (−4) = 11. The first sign decides!"
          ),
          visual: { kind: "term", expr: "7 + (−4) = 3    7 − (−4) = 11" },
        },
      ],
      example: {
        question: t(
          "Kontostand: −25 €. Du zahlst 40 € ein, danach erlässt dir die Bank 10 € Schulden. Neuer Kontostand?",
          "Saldo: −25 €. Versi 40 €, poi la banca ti cancella 10 € di debiti. Nuovo saldo?",
          "Balance: −25 €. You pay in 40 €, then the bank cancels 10 € of your debts. New balance?"
        ),
        steps: [
          t(
            "Einzahlung: −25 + 40 = +15. Die Schulden sind weg, du hast 15 € Guthaben.",
            "Versamento: −25 + 40 = +15. I debiti sono spariti, hai 15 € di Guthaben (credito).",
            "Paying in: −25 + 40 = +15. The debts are gone, you have 15 € Guthaben (credit)."
          ),
          t(
            "Schulden erlassen heißt minus minus: 15 − (−10) = 15 + 10.",
            "Debito cancellato significa meno meno: 15 − (−10) = 15 + 10.",
            "Cancelled debt means minus minus: 15 − (−10) = 15 + 10."
          ),
          t(
            "Neuer Kontostand: +25 € Guthaben.",
            "Nuovo saldo: +25 € di Guthaben (credito).",
            "New balance: +25 € Guthaben (credit)."
          ),
        ],
      },
      mistake: t(
        "„8 − (−5), das ist 8 − 5 = 3.“ Falsch! Das zweite Minus gehört zur Zahl −5. Schulden von 5 € wegnehmen macht dich reicher: 8 − (−5) = 8 + 5 = 13. Wer −(−5) wie −5 behandelt, verliert genau die Richtung.",
        "«8 − (−5), fa 8 − 5 = 3.» Sbagliato! Il secondo meno appartiene al numero −5. Togliere un debito di 5 € ti rende più ricco: 8 − (−5) = 8 + 5 = 13. Chi tratta −(−5) come −5 perde proprio la direzione.",
        "'8 − (−5), that's 8 − 5 = 3.' Wrong! The second minus belongs to the number −5. Removing a 5 € debt makes you richer: 8 − (−5) = 8 + 5 = 13. Treating −(−5) like −5 loses exactly the direction."
      ),
      remember: [
        t("Guthaben = plus, Schulden = minus. Die Null ist die Grenze.", "Guthaben = più, Schulden = meno. Lo zero è il confine.", "Guthaben = plus, Schulden = minus. Zero is the border."),
        t("Plus minus wird minus: 7 + (−4) = 7 − 4. Minus minus wird plus: 7 − (−4) = 7 + 4.", "Più meno fa meno: 7 + (−4) = 7 − 4. Meno meno fa più: 7 − (−4) = 7 + 4.", "Plus minus makes minus: 7 + (−4) = 7 − 4. Minus minus makes plus: 7 − (−4) = 7 + 4."),
        t("Vorzeichen gehört zur Zahl, Rechenzeichen sagt, was du tust.", "Il Vorzeichen appartiene al numero, il Rechenzeichen dice cosa fai.", "The Vorzeichen belongs to the number, the Rechenzeichen says what you do."),
      ],
      check: {
        question: t("Was ist −6 − (−9)?", "Quanto fa −6 − (−9)?", "What is −6 − (−9)?"),
        options: ["−15", "3", "−3", "15"],
        answer: 1,
        explain: t(
          "Minus minus wird plus: −6 − (−9) = −6 + 9 = 3.",
          "Meno meno fa più: −6 − (−9) = −6 + 9 = 3.",
          "Minus minus makes plus: −6 − (−9) = −6 + 9 = 3."
        ),
      },
    },
    {
      id: "512-gleichungen",
      minutes: 13,
      title: t(
        "Gleichungen rückwärts lösen",
        "Equazioni (Gleichungen) al contrario",
        "Solving equations (Gleichungen) backwards"
      ),
      hook: t(
        "„Ich denke mir eine Zahl. Wenn ich 7 wegnehme, bleibt 15.“ Welche Zahl war es? Du rechnest einfach rückwärts — und genau das ist eine Gleichung.",
        "«Penso un numero. Se tolgo 7, resta 15.» Che numero era? Calcoli semplicemente al contrario — ed è esattamente questo una Gleichung (equazione).",
        "'I'm thinking of a number. If I take away 7, 15 is left.' Which number was it? You simply calculate backwards — and that is exactly what a Gleichung (equation) is."
      ),
      explain: [
        t(
          "Eine Gleichung ist eine Waage: Links und rechts vom Gleichheitszeichen steht derselbe Wert. Die Unbekannte x ist die Zahl, die du suchst. Bei 14 − x = 6 fragst du: Was muss ich von 14 wegnehmen, damit 6 übrig bleibt? Antwort: 8, denn 14 − 8 = 6.",
          "Una Gleichung (equazione) è una bilancia: a sinistra e a destra dell'uguale c'è lo stesso valore. L'Unbekannte (incognita) x è il numero che cerchi. In 14 − x = 6 chiedi: cosa devo togliere da 14 perché resti 6? Risposta: 8, perché 14 − 8 = 6.",
          "A Gleichung (equation) is a balance: left and right of the equals sign stand the same value. The Unbekannte (unknown) x is the number you are looking for. In 14 − x = 6 you ask: what must I take away from 14 so that 6 remains? Answer: 8, because 14 − 8 = 6."
        ),
        t(
          "Der Trick heißt rückwärts denken, mit der Umkehraufgabe: Bei a + x = b ist x = b − a. Bei x − a = b ist x = b + a, weil du das Weggenommene wieder dazutust. Und bei a − x = b ist x = a − b: x ist das Stück, das von a abgeschnitten wurde. Merke dir die drei Formen — sie kommen in jeder Schulaufgabe vor.",
          "Il trucco si chiama pensare al contrario, con l'operazione inversa: in a + x = b, x = b − a. In x − a = b, x = b + a, perché rimetti ciò che era stato tolto. E in a − x = b, x = a − b: x è il pezzo tagliato via da a. Impara le tre forme — ci sono in ogni Schulaufgabe (compito in classe).",
          "The trick is thinking backwards, with the inverse operation: in a + x = b, x = b − a. In x − a = b, x = b + a, because you put back what was taken away. And in a − x = b, x = a − b: x is the piece that was cut off from a. Learn the three forms — they appear in every Schulaufgabe (class test)."
        ),
        t(
          "Am Ende kommt immer die Probe: Setze dein x in die Gleichung ein und prüfe, ob links und rechts dasselbe steht. Die Probe fängt fast jeden Fehler — auch den Klassiker, bei dem x größer wird als die ganze Zahl, von der es weggenommen wurde.",
          "Alla fine viene sempre la Probe (prova): metti il tuo x nell'equazione e controlla che a sinistra e a destra ci sia lo stesso. La Probe cattura quasi ogni errore — anche il classico in cui x diventa più grande dell'intero numero da cui è stato tolto.",
          "At the end always comes the Probe (check): put your x into the equation and check that left and right are the same. The Probe catches almost every mistake — including the classic where x becomes bigger than the whole number it was taken from."
        ),
      ],
      terms: [
        { de: "Gleichung", gloss: t("Links und rechts vom = steht derselbe Wert.", "A sinistra e a destra dell'= c'è lo stesso valore (equazione).", "Left and right of the = stand the same value (equation).") },
        { de: "Unbekannte", gloss: t("Die gesuchte Zahl, meist x genannt.", "Il numero cercato, di solito chiamato x (incognita).", "The number you are looking for, usually called x (unknown).") },
        { de: "Probe", gloss: t("x einsetzen und prüfen, ob es stimmt.", "Metti x e controlla se torna (prova).", "Put x in and check whether it works (check).") },
      ],
      animation: [
        {
          caption: t(
            "Die Gleichung: 14 − x = 6. Was wurde von 14 weggenommen?",
            "L'equazione: 14 − x = 6. Cosa è stato tolto da 14?",
            "The equation: 14 − x = 6. What was taken away from 14?"
          ),
          visual: { kind: "term", expr: "14 − x = 6", highlight: "x" },
        },
        {
          caption: t(
            "Rückwärts: x ist das abgeschnittene Stück, also x = 14 − 6 = 8.",
            "Al contrario: x è il pezzo tagliato via, quindi x = 14 − 6 = 8.",
            "Backwards: x is the cut-off piece, so x = 14 − 6 = 8."
          ),
          visual: { kind: "term", expr: "x = 14 − 6 = 8" },
        },
        {
          caption: t(
            "Probe: 14 − 8 = 6 ✓ Die Waage stimmt.",
            "Probe (prova): 14 − 8 = 6 ✓ La bilancia torna.",
            "Probe (check): 14 − 8 = 6 ✓ The balance is right."
          ),
          visual: { kind: "term", expr: "14 − 8 = 6 ✓" },
        },
        {
          caption: t(
            "Andere Form: 9 + x = 23. Rückwärts heißt minus: x = 23 − 9 = 14.",
            "Altra forma: 9 + x = 23. Al contrario significa meno: x = 23 − 9 = 14.",
            "Another form: 9 + x = 23. Backwards means minus: x = 23 − 9 = 14."
          ),
          visual: { kind: "term", expr: "9 + x = 23  →  x = 23 − 9 = 14" },
        },
        {
          caption: t(
            "Dritte Form: x − 7 = 15. Das Weggenommene kommt zurück: x = 15 + 7 = 22.",
            "Terza forma: x − 7 = 15. Ciò che era stato tolto torna: x = 15 + 7 = 22.",
            "Third form: x − 7 = 15. What was taken away comes back: x = 15 + 7 = 22."
          ),
          visual: { kind: "term", expr: "x − 7 = 15  →  x = 15 + 7 = 22" },
        },
      ],
      example: {
        question: t(
          "Löse die Gleichung x − 18 = −5.",
          "Risolvi la Gleichung x − 18 = −5.",
          "Solve the Gleichung x − 18 = −5."
        ),
        steps: [
          t(
            "Form erkennen: x − a = b. Von x wurden 18 weggenommen, übrig bleibt −5.",
            "Riconosci la forma: x − a = b. Da x sono stati tolti 18, resta −5.",
            "Recognise the form: x − a = b. 18 was taken away from x, −5 remains."
          ),
          t(
            "Rückwärts: Das Weggenommene kommt zurück. x = −5 + 18 = 13.",
            "Al contrario: ciò che era stato tolto torna. x = −5 + 18 = 13.",
            "Backwards: what was taken away comes back. x = −5 + 18 = 13."
          ),
          t(
            "Probe: 13 − 18 = −5 ✓",
            "Probe (prova): 13 − 18 = −5 ✓",
            "Probe (check): 13 − 18 = −5 ✓"
          ),
        ],
      },
      mistake: t(
        "„20 − x = 7, also x = 20 + 7 = 27.“ Falsch! x ist das Stück, das von 20 weggenommen wurde — es kann nicht größer als 20 sein. Richtig: x = 20 − 7 = 13. Die Probe hätte es verraten: 20 − 27 = −7, nicht 7.",
        "«20 − x = 7, quindi x = 20 + 7 = 27.» Sbagliato! x è il pezzo tolto da 20 — non può essere più grande di 20. Giusto: x = 20 − 7 = 13. La Probe lo avrebbe rivelato: 20 − 27 = −7, non 7.",
        "'20 − x = 7, so x = 20 + 7 = 27.' Wrong! x is the piece taken away from 20 — it cannot be bigger than 20. Correct: x = 20 − 7 = 13. The Probe would have revealed it: 20 − 27 = −7, not 7."
      ),
      remember: [
        t("a + x = b → x = b − a. x − a = b → x = b + a. a − x = b → x = a − b.", "a + x = b → x = b − a. x − a = b → x = b + a. a − x = b → x = a − b.", "a + x = b → x = b − a. x − a = b → x = b + a. a − x = b → x = a − b."),
        t("Rückwärts denken: Die Umkehraufgabe macht die Rechnung ungeschehen.", "Pensa al contrario: l'operazione inversa annulla il calcolo.", "Think backwards: the inverse operation undoes the calculation."),
        t("Immer die Probe machen: x einsetzen, beide Seiten vergleichen.", "Fai sempre la Probe: metti x, confronta i due lati.", "Always do the Probe: put x in, compare both sides."),
      ],
      check: {
        question: t(
          "Löse: 31 − x = 19. Wie groß ist x?",
          "Risolvi: 31 − x = 19. Quanto vale x?",
          "Solve: 31 − x = 19. What is x?"
        ),
        options: ["50", "12", "−12", "19"],
        answer: 1,
        explain: t(
          "x ist das weggenommene Stück: x = 31 − 19 = 12. Probe: 31 − 12 = 19 ✓",
          "x è il pezzo tolto via: x = 31 − 19 = 12. Probe: 31 − 12 = 19 ✓",
          "x is the piece taken away: x = 31 − 19 = 12. Probe: 31 − 12 = 19 ✓"
        ),
      },
    },
    {
      id: "512-gesetze-klammern",
      minutes: 14,
      title: t(
        "Rechengesetze und Klammern: clever statt stur",
        "Leggi del calcolo e parentesi: furbi, non testardi",
        "Calculation laws and brackets: clever, not stubborn"
      ),
      hook: t(
        "37 + 58 + 63 — wer stur von links rechnet, schwitzt. Wer 37 + 63 zuerst sieht, hat 100 und ist fast fertig. Mathe belohnt die Faulen, die clever sind.",
        "37 + 58 + 63 — chi calcola testardo da sinistra suda. Chi vede prima 37 + 63 ha 100 ed è quasi finito. La matematica premia i pigri furbi.",
        "37 + 58 + 63 — if you stubbornly go left to right, you sweat. If you spot 37 + 63 first, you have 100 and are almost done. Maths rewards the clever lazy."
      ),
      explain: [
        t(
          "Zwei Gesetze machen das Addieren leicht: Das Kommutativgesetz sagt, du darfst Summanden vertauschen: 37 + 63 = 63 + 37. Das Assoziativgesetz sagt, du darfst sie anders zusammenfassen: (37 + 63) + 58 statt 37 + (63 + 58). Zusammen heißt das: Suche dir runde Zahlen — das ist ein Rechenvorteil.",
          "Due leggi rendono facile l'addizione: il Kommutativgesetz (legge commutativa) dice che puoi scambiare gli addendi: 37 + 63 = 63 + 37. L'Assoziativgesetz (legge associativa) dice che puoi raggrupparli diversamente: (37 + 63) + 58 invece di 37 + (63 + 58). Insieme significa: cerca i numeri tondi — è un Rechenvorteil (vantaggio di calcolo).",
          "Two laws make adding easy: the Kommutativgesetz (commutative law) says you may swap summands: 37 + 63 = 63 + 37. The Assoziativgesetz (associative law) says you may group them differently: (37 + 63) + 58 instead of 37 + (63 + 58). Together that means: look for round numbers — that is a Rechenvorteil (calculation advantage)."
        ),
        t(
          "Aber Vorsicht: Vertauschen geht nur bei Plus. 50 − 20 = 30, aber 20 − 50 = −30. Bei Minus entscheidet die Reihenfolge über das Vorzeichen. Erst wenn du alles als Summe mit Vorzeichen schreibst — 50 + (−20) — darfst du wieder tauschen, weil das Vorzeichen mitwandert.",
          "Ma attenzione: scambiare si può solo con il più. 50 − 20 = 30, ma 20 − 50 = −30. Con il meno l'ordine decide il segno. Solo quando scrivi tutto come somma con segni — 50 + (−20) — puoi scambiare di nuovo, perché il segno si sposta insieme al numero.",
          "But careful: swapping only works with plus. 50 − 20 = 30, but 20 − 50 = −30. With minus, the order decides the sign. Only when you write everything as a sum with signs — 50 + (−20) — may you swap again, because the sign travels with the number."
        ),
        t(
          "Und die Klammern: Steht ein Plus vor der Klammer, darf sie einfach wegfallen: 80 + (35 − 15) = 80 + 35 − 15 = 100. Steht ein Minus vor der Klammer, dreht sich jedes Vorzeichen darin um: 80 − (35 − 15) = 80 − 35 + 15 = 60. Das Minus vor der Klammer gehört zu jedem Teil darin — kein Zeichen darf verloren gehen.",
          "E le parentesi: se davanti c'è un più, la parentesi può semplicemente sparire: 80 + (35 − 15) = 80 + 35 − 15 = 100. Se davanti c'è un meno, ogni segno dentro si ribalta: 80 − (35 − 15) = 80 − 35 + 15 = 60. Il meno davanti alla parentesi riguarda ogni parte dentro — nessun segno deve perdersi.",
          "And the brackets: if there is a plus in front, the bracket may simply disappear: 80 + (35 − 15) = 80 + 35 − 15 = 100. If there is a minus in front, every sign inside flips: 80 − (35 − 15) = 80 − 35 + 15 = 60. The minus in front of a bracket applies to every part inside — no sign may get lost."
        ),
      ],
      terms: [
        { de: "Kommutativgesetz", gloss: t("Summanden darf man vertauschen: a + b = b + a.", "Gli addendi si possono scambiare: a + b = b + a.", "Summands may be swapped: a + b = b + a.") },
        { de: "Assoziativgesetz", gloss: t("Summanden darf man anders zusammenfassen.", "Gli addendi si possono raggruppare diversamente.", "Summands may be grouped differently.") },
        { de: "Term", gloss: t("Ein Rechenausdruck wie 80 − (35 − 15).", "Un'espressione di calcolo come 80 − (35 − 15).", "A calculation expression like 80 − (35 − 15).") },
      ],
      animation: [
        {
          caption: t(
            "37 + 58 + 63 stur von links: 95 + 63 … geht, aber mühsam.",
            "37 + 58 + 63 testardo da sinistra: 95 + 63 … si può, ma è faticoso.",
            "37 + 58 + 63 stubbornly from the left: 95 + 63 … works, but it's hard work."
          ),
          visual: { kind: "term", expr: "37 + 58 + 63", highlight: "37 + 58" },
        },
        {
          caption: t(
            "Clever: Vertauschen und zusammenfassen. 37 + 63 = 100, dann 100 + 58 = 158.",
            "Furbo: scambia e raggruppa. 37 + 63 = 100, poi 100 + 58 = 158.",
            "Clever: swap and group. 37 + 63 = 100, then 100 + 58 = 158."
          ),
          visual: { kind: "term", expr: "(37 + 63) + 58 = 100 + 58 = 158", highlight: "37 + 63" },
        },
        {
          caption: t(
            "Aber bei Minus ist Tauschen verboten: 50 − 20 = 30, doch 20 − 50 = −30.",
            "Ma con il meno scambiare è vietato: 50 − 20 = 30, però 20 − 50 = −30.",
            "But with minus, swapping is forbidden: 50 − 20 = 30, yet 20 − 50 = −30."
          ),
          visual: { kind: "line", min: -40, max: 40, step: 10, markers: [{ v: 30, label: "50 − 20", tone: "a" }, { v: -30, label: "20 − 50", tone: "b" }] },
        },
        {
          caption: t(
            "Minus vor der Klammer: Jedes Zeichen dreht sich um. 80 − (35 − 15) = 80 − 35 + 15 = 60.",
            "Meno davanti alla parentesi: ogni segno si ribalta. 80 − (35 − 15) = 80 − 35 + 15 = 60.",
            "Minus in front of the bracket: every sign flips. 80 − (35 − 15) = 80 − 35 + 15 = 60."
          ),
          visual: { kind: "term", expr: "80 − (35 − 15) = 80 − 35 + 15 = 60", highlight: "− (35 − 15)" },
        },
        {
          caption: t(
            "Plus vor der Klammer: Nichts dreht sich. 80 + (35 − 15) = 80 + 35 − 15 = 100.",
            "Più davanti alla parentesi: niente si ribalta. 80 + (35 − 15) = 80 + 35 − 15 = 100.",
            "Plus in front of the bracket: nothing flips. 80 + (35 − 15) = 80 + 35 − 15 = 100."
          ),
          visual: { kind: "term", expr: "80 + (35 − 15) = 80 + 35 − 15 = 100", highlight: "+ (35 − 15)" },
        },
      ],
      example: {
        question: t(
          "Berechne clever: 48 + 75 + 52 − 25",
          "Calcola in modo furbo: 48 + 75 + 52 − 25",
          "Calculate cleverly: 48 + 75 + 52 − 25"
        ),
        steps: [
          t(
            "Runde Paare suchen: 48 + 52 = 100 und 75 − 25 = 50.",
            "Cerca coppie tonde: 48 + 52 = 100 e 75 − 25 = 50.",
            "Look for round pairs: 48 + 52 = 100 and 75 − 25 = 50."
          ),
          t(
            "Vertauschen und zusammenfassen ist erlaubt, weil jedes Vorzeichen mitwandert: (48 + 52) + (75 − 25).",
            "Scambiare e raggruppare è permesso, perché ogni segno si sposta insieme al numero: (48 + 52) + (75 − 25).",
            "Swapping and grouping is allowed, because every sign travels with its number: (48 + 52) + (75 − 25)."
          ),
          t(
            "100 + 50 = 150. Fertig — ganz ohne schriftliches Rechnen.",
            "100 + 50 = 150. Fatto — senza calcolo in colonna.",
            "100 + 50 = 150. Done — without any column calculation."
          ),
        ],
      },
      mistake: t(
        "„90 − (40 − 10) = 90 − 40 − 10 = 40.“ Falsch — das zweite Zeichen in der Klammer wurde vergessen! Minus vor der Klammer dreht beide Zeichen um: 90 − 40 + 10 = 60. Kontrolle ohne Auflösen: 90 − 30 = 60 ✓",
        "«90 − (40 − 10) = 90 − 40 − 10 = 40.» Sbagliato — il secondo segno nella parentesi è stato dimenticato! Il meno davanti ribalta entrambi i segni: 90 − 40 + 10 = 60. Controllo senza sciogliere: 90 − 30 = 60 ✓",
        "'90 − (40 − 10) = 90 − 40 − 10 = 40.' Wrong — the second sign in the bracket was forgotten! A minus in front flips both signs: 90 − 40 + 10 = 60. Check without removing: 90 − 30 = 60 ✓"
      ),
      remember: [
        t("Kommutativ- und Assoziativgesetz: Bei Plus darfst du tauschen und gruppieren — suche runde Zahlen.", "Kommutativgesetz e Assoziativgesetz: con il più puoi scambiare e raggruppare — cerca numeri tondi.", "Kommutativgesetz and Assoziativgesetz: with plus you may swap and group — look for round numbers."),
        t("Bei Minus entscheidet die Reihenfolge: 50 − 20 ≠ 20 − 50.", "Con il meno decide l'ordine: 50 − 20 ≠ 20 − 50.", "With minus the order decides: 50 − 20 ≠ 20 − 50."),
        t("Plus vor der Klammer: Zeichen bleiben. Minus vor der Klammer: Alle Zeichen drehen sich um.", "Più davanti alla parentesi: i segni restano. Meno davanti: tutti i segni si ribaltano.", "Plus in front of a bracket: signs stay. Minus in front: all signs flip."),
      ],
      check: {
        question: t("Was ist 65 − (25 − 5)?", "Quanto fa 65 − (25 − 5)?", "What is 65 − (25 − 5)?"),
        options: ["35", "45", "55", "40"],
        answer: 1,
        explain: t(
          "Minus vor der Klammer dreht beide Zeichen um: 65 − 25 + 5 = 45. Kontrolle: 65 − 20 = 45 ✓",
          "Il meno davanti alla parentesi ribalta entrambi i segni: 65 − 25 + 5 = 45. Controllo: 65 − 20 = 45 ✓",
          "The minus in front of the bracket flips both signs: 65 − 25 + 5 = 45. Check: 65 − 20 = 45 ✓"
        ),
      },
    },
  ],
};
