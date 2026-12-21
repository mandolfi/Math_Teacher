export type Lang = "de" | "it" | "en";
export type L = Record<Lang, string>;
export const LANGS: { code: Lang; label: string }[] = [
  { code: "de", label: "DE" },
  { code: "it", label: "IT" },
  { code: "en", label: "EN" },
];

export const ui = {
  tagline: {
    de: "Mathe verstehen, nicht nur üben.",
    it: "Capire la matematica, non solo fare esercizi.",
    en: "Understand maths, don't just practise it.",
  } as L,
  heroSub: {
    de: "Interaktive Mathematik für die 5. Klasse Gymnasium in Bayern — nach dem LehrplanPLUS. Kurze Lektionen, Labore zum Anfassen, Aufgaben, die dir sagen, warum etwas falsch war.",
    it: "Matematica interattiva per la 5ª classe del Gymnasium in Baviera — secondo il LehrplanPLUS. Lezioni brevi, laboratori da toccare, esercizi che ti dicono perché hai sbagliato.",
    en: "Interactive maths for Year 5 Gymnasium in Bavaria — following the LehrplanPLUS. Short lessons, hands-on labs, exercises that tell you why an answer was wrong.",
  } as L,
  startDemo: { de: "Demo-Lektion starten", it: "Inizia la lezione demo", en: "Start the demo lesson" } as L,
  seeMap: { de: "Lernweg ansehen", it: "Guarda il percorso", en: "See the learning path" } as L,
  noLogin: {
    de: "Ohne Anmeldung. Dein Fortschritt bleibt auf diesem Gerät.",
    it: "Senza login. I tuoi progressi restano su questo dispositivo.",
    en: "No sign-in needed. Your progress stays on this device.",
  } as L,
  howTitle: { de: "So funktioniert es", it: "Come funziona", en: "How it works" } as L,
  how: [
    {
      t: { de: "1 · Verstehen", it: "1 · Capire", en: "1 · Understand" } as L,
      d: {
        de: "Jede Lektion zeigt die Idee Schritt für Schritt — mit echten Zahlen, nicht mit Dekoration.",
        it: "Ogni lezione mostra l'idea passo dopo passo — con numeri veri, non decorazioni.",
        en: "Every lesson shows the idea step by step — with real numbers, not decoration.",
      } as L,
    },
    {
      t: { de: "2 · Ausprobieren", it: "2 · Provare", en: "2 · Try it" } as L,
      d: {
        de: "Im Labor ziehst du Zahlen, änderst die Skala und siehst sofort, was passiert.",
        it: "Nel laboratorio trascini i numeri, cambi la scala e vedi subito cosa succede.",
        en: "In the lab you drag numbers, change the scale and see what happens at once.",
      } as L,
    },
    {
      t: { de: "3 · Üben mit Diagnose", it: "3 · Allenarsi con diagnosi", en: "3 · Practise with diagnosis" } as L,
      d: {
        de: "Aufgaben mit immer neuen Zahlen. Bei Fehlern erfährst du genau, welcher Gedanke falsch war.",
        it: "Esercizi con numeri sempre nuovi. Se sbagli, scopri esattamente quale ragionamento era sbagliato.",
        en: "Exercises with fresh numbers every time. If you're wrong, you learn exactly which idea went wrong.",
      } as L,
    },
  ],
  blocksTitle: {
    de: "Die 7 Lernbereiche der 5. Klasse",
    it: "I 7 Lernbereiche della 5ª classe",
    en: "The 7 Lernbereiche of Year 5",
  } as L,
  blocksSub: {
    de: "Reihenfolge und Stunden wie im LehrplanPLUS (ca. 112 Stunden, 4 pro Woche). Block 5.1.1 ist fertig — die anderen kommen Schritt für Schritt.",
    it: "Ordine e ore come nel LehrplanPLUS (ca. 112 ore, 4 a settimana). Il blocco 5.1.1 è pronto — gli altri arrivano passo dopo passo.",
    en: "Order and hours as in the LehrplanPLUS (about 112 hours, 4 per week). Block 5.1.1 is ready — the others follow step by step.",
  } as L,
  hours: { de: "ca. {n} Std.", it: "ca. {n} ore", en: "about {n} hrs" } as L,
  comingSoon: { de: "Kommt bald", it: "In arrivo", en: "Coming soon" } as L,
  available: { de: "Bereit", it: "Pronto", en: "Ready" } as L,
  navHome: { de: "Start", it: "Home", en: "Home" } as L,
  navMap: { de: "Lernweg", it: "Percorso", en: "Path" } as L,
  navLab: { de: "Labor", it: "Laboratorio", en: "Lab" } as L,
  navExercises: { de: "Üben", it: "Esercizi", en: "Practise" } as L,
  mapTitle: { de: "Dein Lernweg", it: "Il tuo percorso", en: "Your learning path" } as L,
  nextStep: { de: "Dein nächster Schritt", it: "Il tuo prossimo passo", en: "Your next step" } as L,
  lessons: { de: "Lektionen", it: "Lezioni", en: "Lessons" } as L,
  lesson: { de: "Lektion", it: "Lezione", en: "Lesson" } as L,
  minutes: { de: "{n} Min.", it: "{n} min", en: "{n} min" } as L,
  done: { de: "Geschafft", it: "Completato", en: "Done" } as L,
  inProgress: { de: "Angefangen", it: "In corso", en: "In progress" } as L,
  todo: { de: "Noch offen", it: "Da fare", en: "To do" } as L,
  labChallenge: { de: "Labor-Challenge", it: "Laboratorio-challenge", en: "Lab challenge" } as L,
  exercises: { de: "Übungsaufgaben", it: "Esercizi di allenamento", en: "Practice exercises" } as L,
  resetProgress: { de: "Fortschritt löschen", it: "Azzera i progressi", en: "Reset progress" } as L,
  resetConfirm: {
    de: "Wirklich alles löschen? XP, Lektionen und Labor gehen verloren.",
    it: "Vuoi davvero cancellare tutto? XP, lezioni e laboratorio andranno persi.",
    en: "Really delete everything? XP, lessons and lab will be lost.",
  } as L,
  hook: { de: "Worum geht's?", it: "Di cosa si tratta?", en: "What's this about?" } as L,
  explain: { de: "Die Idee", it: "L'idea", en: "The idea" } as L,
  watch: { de: "Schau es dir Schritt für Schritt an", it: "Guardalo passo dopo passo", en: "Watch it step by step" } as L,
  example: { de: "Beispiel, Schritt für Schritt", it: "Esempio svolto passo passo", en: "Worked example, step by step" } as L,
  commonMistake: { de: "Der typische Fehler", it: "L'errore tipico", en: "The typical mistake" } as L,
  remember: { de: "3 Dinge zum Merken", it: "3 cose da ricordare", en: "3 things to remember" } as L,
  miniCheck: { de: "Mini-Check", it: "Mini-check", en: "Mini-check" } as L,
  checkAnswer: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  correct: { de: "Genau richtig!", it: "Esatto!", en: "Exactly right!" } as L,
  notYet: { de: "Noch nicht. Schau dir den Hinweis an und versuch es noch einmal.", it: "Non ancora. Guarda il suggerimento e riprova.", en: "Not yet. Read the hint and try again." } as L,
  finishLesson: { de: "Lektion abschließen (+20 XP)", it: "Completa la lezione (+20 XP)", en: "Finish lesson (+20 XP)" } as L,
  lessonDoneMsg: {
    de: "Lektion geschafft! Weiter geht es im Lernweg.",
    it: "Lezione completata! Continua dal percorso.",
    en: "Lesson done! Continue on your path.",
  } as L,
  backToMap: { de: "Zum Lernweg", it: "Vai al percorso", en: "Go to the path" } as L,
  play: { de: "Abspielen", it: "Play", en: "Play" } as L,
  pause: { de: "Pause", it: "Pausa", en: "Pause" } as L,
  prev: { de: "Zurück", it: "Indietro", en: "Back" } as L,
  next: { de: "Weiter", it: "Avanti", en: "Next" } as L,
  stepOf: { de: "Schritt {a} von {b}", it: "Passo {a} di {b}", en: "Step {a} of {b}" } as L,
  terms: { de: "Wörter aus dem Unterricht", it: "Parole che usa la scuola", en: "Words your school uses" } as L,
  level: { de: "Stufe", it: "Livello", en: "Level" } as L,
  newExercise: { de: "Neue Aufgabe", it: "Nuovo esercizio", en: "New exercise" } as L,
  yourAnswer: { de: "Deine Antwort", it: "La tua risposta", en: "Your answer" } as L,
  tryAgain: { de: "Noch ein Versuch", it: "Secondo tentativo", en: "Second try" } as L,
  showSolution: { de: "Lösung ansehen", it: "Mostra la soluzione", en: "Show solution" } as L,
  solution: { de: "So geht es", it: "Ecco come si fa", en: "Here's how" } as L,
  hint: { de: "Tipp", it: "Suggerimento", en: "Hint" } as L,
  statsTitle: { de: "Deine Fehler-Statistik", it: "Le tue statistiche sugli errori", en: "Your error statistics" } as L,
  statsEmpty: {
    de: "Noch keine Fehler aufgezeichnet. Übe ein paar Aufgaben — hier siehst du dann, welcher Fehlertyp am häufigsten vorkommt.",
    it: "Nessun errore registrato finora. Fai qualche esercizio: qui vedrai quale tipo di errore capita più spesso.",
    en: "No errors recorded yet. Do a few exercises — then you'll see which error type happens most.",
  } as L,
  solvedCount: { de: "{n} Aufgaben gelöst", it: "{n} esercizi risolti", en: "{n} exercises solved" } as L,
  footer: {
    de: "Mathe Teacher (Arbeitsname) · Mathematik 5. Klasse Gymnasium Bayern · Inhalte original, ausgerichtet am LehrplanPLUS. Keine Werbung, kein Chat, keine Ranglisten.",
    it: "Mathe Teacher (nome provvisorio) · Matematica 5ª Gymnasium Baviera · Contenuti originali, allineati al LehrplanPLUS. Niente pubblicità, niente chat, niente classifiche.",
    en: "Mathe Teacher (working title) · Year 5 Gymnasium maths, Bavaria · Original content aligned with the LehrplanPLUS. No ads, no chat, no leaderboards.",
  } as L,
};

export const errorFeedback: Record<string, L> = {
  "negative-order": {
    de: "Achtung, der Klassiker: Bei negativen Zahlen ist die größere Ziffer nicht die größere Zahl. −8 liegt auf der Zahlengeraden weiter links als −3, also ist −8 kleiner. Denk an Temperaturen: −8 °C ist kälter als −3 °C.",
    it: "Attenzione, è l'errore classico: con i numeri negativi la cifra più grande non è il numero più grande. −8 sta più a sinistra di −3 sulla retta, quindi −8 è più piccolo. Pensa alle temperature: −8 °C è più freddo di −3 °C.",
    en: "Careful, this is the classic trap: with negative numbers, the bigger digit is not the bigger number. −8 sits further left than −3 on the number line, so −8 is smaller. Think of temperatures: −8 °C is colder than −3 °C.",
  },
  "betrag-confusion": {
    de: "Hier hast du Zahl und Betrag verwechselt. Der Betrag ist der Abstand zur Null — er ist nie negativ. Die Zahl selbst darf negativ sein, ihr Betrag nicht.",
    it: "Qui hai confuso numero e Betrag. Il Betrag è la distanza dallo zero — non è mai negativo. Il numero può essere negativo, il suo Betrag no.",
    en: "You mixed up the number and its Betrag. The Betrag is the distance from zero — it is never negative. The number itself can be negative, its Betrag cannot.",
  },
  "rounding-place": {
    de: "Du hast an der falschen Stelle gerundet. Markiere zuerst die Stelle, auf die gerundet werden soll — und schau dir dann nur die Ziffer direkt rechts davon an.",
    it: "Hai arrotondato alla cifra sbagliata. Prima segna la posizione a cui arrotondare — poi guarda solo la cifra subito a destra.",
    en: "You rounded to the wrong place. First mark the place you round to — then look only at the digit directly to its right.",
  },
  "rounding-direction": {
    de: "Die Stelle stimmt, aber die Richtung nicht: Ist die Ziffer rechts 0–4, bleibt die Stelle gleich (abrunden). Ist sie 5–9, wird sie um 1 größer (aufrunden).",
    it: "La posizione è giusta, ma la direzione no: se la cifra a destra è 0–4, la posizione resta uguale (arrotonda giù). Se è 5–9, aumenta di 1 (arrotonda su).",
    en: "The place is right, but the direction isn't: if the digit to the right is 0–4, the place stays (round down). If it's 5–9, it grows by 1 (round up).",
  },
  scale: {
    de: "Die Skala hat dich erwischt: Zähle nicht die Striche, sondern rechne mit dem Abstand zwischen zwei Strichen — und starte beim linken Wert der Zahlengeraden, nicht bei 0.",
    it: "La scala ti ha fregato: non contare i segni, ma usa la distanza tra due segni — e parti dal valore a sinistra della retta, non da 0.",
    en: "The scale caught you: don't count ticks, use the distance between two ticks — and start from the left-hand value of the line, not from 0.",
  },
  "place-value": {
    de: "Die Ziffer stimmt, aber ihr Wert hängt von ihrer Stelle ab. Eine 7 an der Hunderterstelle ist 700 wert, nicht 7. Zähle die Stellen von rechts: Einer, Zehner, Hunderter …",
    it: "La cifra è giusta, ma il suo valore dipende dalla posizione. Un 7 nella posizione delle centinaia vale 700, non 7. Conta le posizioni da destra: unità, decine, centinaia…",
    en: "The digit is right, but its value depends on its place. A 7 in the hundreds place is worth 700, not 7. Count places from the right: ones, tens, hundreds…",
  },
  generic: {
    de: "Das stimmt noch nicht. Geh die Aufgabe in Ruhe noch einmal durch — der Tipp hilft dir.",
    it: "Non è ancora giusto. Rileggi l'esercizio con calma — il suggerimento ti aiuta.",
    en: "Not right yet. Go through the exercise calmly once more — the hint will help.",
  },
};

export const errorNames: Record<string, L> = {
  "negative-order": { de: "Negative Zahlen ordnen", it: "Ordinare i negativi", en: "Ordering negatives" },
  "betrag-confusion": { de: "Betrag verwechselt", it: "Betrag confuso", en: "Betrag mix-up" },
  "rounding-place": { de: "Falsche Rundungsstelle", it: "Cifra di arrotondamento sbagliata", en: "Wrong rounding place" },
  "rounding-direction": { de: "Rundungsrichtung", it: "Direzione di arrotondamento", en: "Rounding direction" },
  scale: { de: "Skala der Zahlengeraden", it: "Scala della retta", en: "Number-line scale" },
  "place-value": { de: "Stellenwert", it: "Valore posizionale", en: "Place value" },
  generic: { de: "Andere Fehler", it: "Altri errori", en: "Other errors" },
};

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
