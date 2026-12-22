// Testi landing (fase 4) — locali perché lib/i18n.ts è di un altro filone.
// Solo affermazioni verificabili (fase 5 completa): Mathe 60 lezioni +
// 15 laboratori + 117 tipi generati; Deutsch/Englisch/Geographie/NuT
// Klasse 5+6: 96 lezioni, 384 esercizi banca; Grundschule Klasse 1;
// piattaforma famiglia con XP/premi.
// account gratuito con export/cancellazione, nessuna pubblicità/chat.
import type { L } from "./i18n.ts";

const t = (de: string, it: string, en: string): L => ({ de, it, en });

export const landing = {
  stats: [
    { n: "156", label: t("Lektionen in 5 Fächern, Klasse 5 + 6", "lezioni in 5 materie, Klasse 5 + 6", "lessons in 5 subjects, grades 5 + 6") },
    { n: "15", label: t("Mathe-Labore zum Anfassen", "laboratori di matematica da toccare", "hands-on maths labs") },
    { n: "117", label: t("Mathe-Aufgabentypen mit neuen Zahlen", "tipi di esercizi di matematica con numeri nuovi", "maths exercise types with fresh numbers") },
    { n: "3", label: t("Sprachen: Deutsch, Italiano, English", "lingue: Deutsch, Italiano, English", "languages: Deutsch, Italiano, English") },
  ],
  benefitsTitle: t(
    "Warum Kinder hier wirklich weiterkommen",
    "Perché qui i bambini fanno davvero progressi",
    "Why children actually make progress here",
  ),
  benefits: [
    {
      icon: "🔍",
      title: t("Fehler werden erklärt, nicht nur gezählt", "Gli errori vengono spiegati, non solo contati", "Mistakes are explained, not just counted"),
      text: t(
        "Jede Aufgabe kennt die typischen Denkfehler — zum Beispiel „−5 ist größer als −3, weil 5 größer ist“. Dein Kind erfährt genau, welcher Gedanke falsch war, und bekommt einen zweiten Versuch.",
        "Ogni esercizio conosce gli errori di ragionamento tipici — per esempio «−5 è più grande di −3 perché 5 è più grande». Tuo figlio scopre esattamente quale ragionamento era sbagliato e ha un secondo tentativo.",
        "Every exercise knows the typical thinking mistakes — for example “−5 is bigger than −3 because 5 is bigger”. Your child learns exactly which idea went wrong and gets a second try.",
      ),
    },
    {
      icon: "🎯",
      title: t("Wiederholen, was wirklich wackelt", "Ripassare ciò che traballa davvero", "Review what actually wobbles"),
      text: t(
        "Die App merkt sich, welche Fehlertypen sich häufen, und stellt gezielt Aufgaben dazu — statt alles von vorne zu üben. So wird aus 15 Minuten Üben echte Lückenschließung.",
        "L'app ricorda quali tipi di errore si accumulano e propone esercizi mirati su quelli — invece di ripassare tutto da capo. Così 15 minuti di allenamento chiudono davvero le lacune.",
        "The app remembers which error types pile up and sets targeted exercises for them — instead of practising everything from scratch. That turns 15 minutes of practice into real gap-closing.",
      ),
    },
    {
      icon: "✍️",
      title: t("Schulaufgaben ohne Überraschung", "Schulaufgaben senza sorprese", "Schulaufgaben without surprises"),
      text: t(
        "Simulationen im Format der echten Schulaufgabe — mit Zeit, ohne Taschenrechner, mit Punktestand und Auswertung pro Fehlertyp. Dein Kind kennt das Format, bevor es zählt.",
        "Simulazioni nel formato della vera Schulaufgabe — con tempo, senza calcolatrice, con punteggio e analisi per tipo di errore. Tuo figlio conosce il formato prima che conti davvero.",
        "Simulations in the format of the real Schulaufgabe — timed, no calculator, with a score and a breakdown by error type. Your child knows the format before it counts.",
      ),
    },
    {
      icon: "🇩🇪",
      title: t("Die Wörter aus dem Unterricht", "Le parole che usa la scuola", "The words school uses"),
      text: t(
        "Betrag, Zahlengerade, Stellenwertsystem: Die deutschen Fachwörter stehen in jeder Lektion — mit Erklärung auf Deutsch, Italienisch oder Englisch. Hilft besonders, wenn zu Hause eine andere Sprache gesprochen wird.",
        "Betrag, Zahlengerade, Stellenwertsystem: i termini tedeschi della scuola sono in ogni lezione — con spiegazione in tedesco, italiano o inglese. Aiuta soprattutto se a casa si parla un'altra lingua.",
        "Betrag, Zahlengerade, Stellenwertsystem: the German school terms are in every lesson — explained in German, Italian or English. Especially helpful if another language is spoken at home.",
      ),
    },
    {
      icon: "🏅",
      title: t("Motivation ohne Druck", "Motivazione senza pressione", "Motivation without pressure"),
      text: t(
        "XP, Level und Abzeichen für geschaffte Blöcke — aber keine Ranglisten, keine Streaks, die bei einer Pause kaputtgehen, und nichts, was verloren gehen kann. Pausen sind okay.",
        "XP, livelli e badge per i blocchi completati — ma niente classifiche, niente streak che si rompono con una pausa e niente che si possa perdere. Fare una pausa va benissimo.",
        "XP, levels and badges for finished blocks — but no leaderboards, no streaks that break when you take a break, and nothing that can be lost. Breaks are fine.",
      ),
    },
    {
      icon: "🧪",
      title: t("Verstehen durch Ausprobieren", "Capire provando", "Understanding by trying"),
      text: t(
        "In den Laboren ziehen Kinder Zahlen auf der Zahlengeraden, ändern Skalen und sehen sofort, was passiert. Wer es selbst bewegt hat, muss es nicht auswendig lernen.",
        "Nei laboratori i bambini trascinano i numeri sulla retta, cambiano le scale e vedono subito cosa succede. Chi l'ha mosso con le proprie mani non deve impararlo a memoria.",
        "In the labs children drag numbers on the number line, change scales and see what happens at once. What you've moved yourself, you don't have to memorise.",
      ),
    },
  ],
  parentsEyebrow: t("Für Eltern", "Per i genitori", "For parents"),
  parentsTitle: t(
    "Du siehst, wo dein Kind steht — ohne daneben zu sitzen",
    "Vedi a che punto è tuo figlio — senza dovergli stare accanto",
    "See where your child stands — without sitting next to them",
  ),
  parentsLead: t(
    "Mathe Teacher ist für die 5. und 6. Klasse Gymnasium in Bayern gebaut (LehrplanPLUS, alle 15 Lernbereiche). Kinder lernen allein in kurzen Einheiten; du behältst den Überblick.",
    "Mathe Teacher è pensato per la 5ª e 6ª classe del Gymnasium in Baviera (LehrplanPLUS, tutti e 15 i Lernbereiche). I bambini imparano da soli in sessioni brevi; tu mantieni la visione d'insieme.",
    "Mathe Teacher is built for Years 5 and 6 Gymnasium in Bavaria (LehrplanPLUS, all 15 Lernbereiche). Children learn on their own in short sessions; you keep the overview.",
  ),
  parentsPoints: [
    {
      title: t("Elternansicht im Konto", "Vista genitore nell'account", "Parent view in the account"),
      text: t(
        "Fortschritt pro Lernbereich, Stärken, die häufigsten Fehlertypen in einfacher Sprache und eine Empfehlung, was als Nächstes dran ist — inklusive letztem Schulaufgaben-Ergebnis.",
        "Progressi per Lernbereich, punti forti, i tipi di errore più frequenti in linguaggio semplice e un consiglio su cosa fare dopo — incluso l'ultimo risultato di Schulaufgabe.",
        "Progress per Lernbereich, strengths, the most common error types in plain language and a recommendation for what comes next — including the latest Schulaufgabe result.",
      ),
    },
    {
      title: t("Datenschutz für Kinder ernst genommen", "Privacy dei minori presa sul serio", "Children's privacy taken seriously"),
      text: t(
        "Ohne Konto bleibt der Fortschritt nur auf dem Gerät. Mit Konto speichern wir nur, was zum Lernen nötig ist: Lektionen, XP, Fehlertypen. Daten lassen sich jederzeit exportieren und das Konto vollständig löschen.",
        "Senza account i progressi restano solo sul dispositivo. Con l'account salviamo solo ciò che serve per imparare: lezioni, XP, tipi di errore. I dati si possono esportare in qualsiasi momento e l'account si può cancellare completamente.",
        "Without an account, progress stays only on the device. With an account we store only what's needed for learning: lessons, XP, error types. Data can be exported at any time and the account deleted completely.",
      ),
    },
    {
      title: t("Keine Werbung, kein Chat, keine Ranglisten", "Niente pubblicità, niente chat, niente classifiche", "No ads, no chat, no leaderboards"),
      text: t(
        "Nichts lenkt vom Lernen ab und kein Fremder kann dein Kind kontaktieren. Es gibt keine öffentlichen Profile und keinen Vergleich mit anderen Kindern.",
        "Niente distrae dall'apprendimento e nessuno sconosciuto può contattare tuo figlio. Non ci sono profili pubblici né confronti con altri bambini.",
        "Nothing distracts from learning and no stranger can contact your child. There are no public profiles and no comparison with other children.",
      ),
    },
    {
      title: t("Kostenlos starten, ohne Risiko", "Inizia gratis, senza rischi", "Start free, no risk"),
      text: t(
        "Die Demo-Lektion und der Lernweg funktionieren ohne Konto. Ein kostenloses Konto speichert den Fortschritt auf allen Geräten — mehr braucht es nicht.",
        "La lezione demo e il percorso funzionano senza account. Un account gratuito salva i progressi su tutti i dispositivi — non serve altro.",
        "The demo lesson and the learning path work without an account. A free account saves progress on every device — that's all you need.",
      ),
    },
  ],
  faqTitle: t("Häufige Fragen von Eltern", "Domande frequenti dei genitori", "Parents' frequent questions"),
  faq: [
    {
      q: t("Für wen ist Mathe Teacher gedacht?", "Per chi è pensato Mathe Teacher?", "Who is Mathe Teacher for?"),
      a: t(
        "Für Kinder in der 5. und 6. Klasse Gymnasium in Bayern. Inhalt und Reihenfolge folgen dem LehrplanPLUS: von ganzen Zahlen und Geometrie über Brüche und Dezimalzahlen bis zu Volumen und Prozentrechnung.",
        "Per bambini della 5ª e 6ª classe del Gymnasium in Baviera. Contenuti e ordine seguono il LehrplanPLUS: dai numeri interi e la geometria alle frazioni, ai decimali, ai volumi e alle percentuali.",
        "For children in Years 5 and 6 Gymnasium in Bavaria. Content and order follow the LehrplanPLUS: from integers and geometry through fractions and decimals to volume and percentages.",
      ),
    },
    {
      q: t("Braucht mein Kind ein Konto?", "Mio figlio ha bisogno di un account?", "Does my child need an account?"),
      a: t(
        "Nein. Ohne Konto kann dein Kind sofort loslegen; der Fortschritt bleibt dann auf diesem Gerät. Mit einem kostenlosen Konto wird er gespeichert und ist auf allen Geräten gleich — und du bekommst die Elternansicht.",
        "No. Senza account tuo figlio può iniziare subito; i progressi restano su quel dispositivo. Con un account gratuito vengono salvati e restano uguali su tutti i dispositivi — e tu ottieni la vista genitore.",
        "No. Without an account your child can start right away; progress then stays on that device. With a free account it is saved and stays the same on every device — and you get the parent view.",
      ),
    },
    {
      q: t("Wie lange dauert eine Lerneinheit?", "Quanto dura una sessione di studio?", "How long is a learning session?"),
      a: t(
        "Eine Lektion dauert etwa 11–18 Minuten, ein Labor oder eine Übungsrunde noch kürzer. Die App schlägt immer den nächsten Schritt vor, damit keine Zeit mit Suchen verloren geht.",
        "Una lezione dura circa 11–18 minuti, un laboratorio o un giro di esercizi ancora meno. L'app propone sempre il passo successivo, così non si perde tempo a cercare.",
        "A lesson takes about 11–18 minutes, a lab or a round of exercises even less. The app always suggests the next step, so no time is lost searching.",
      ),
    },
    {
      q: t("Welche Daten werden über mein Kind gespeichert?", "Quali dati vengono salvati su mio figlio?", "What data is stored about my child?"),
      a: t(
        "Nur Lernfortschritt: abgeschlossene Lektionen und Labore, XP, gelöste Aufgaben und Fehlertypen — plus E-Mail und Name fürs Konto. Keine Werbung, kein Tracking für Werbezwecke, kein Chat. Export und vollständige Löschung sind im Konto jederzeit möglich.",
        "Solo i progressi di apprendimento: lezioni e laboratori completati, XP, esercizi risolti e tipi di errore — più email e nome per l'account. Niente pubblicità, niente tracciamento pubblicitario, niente chat. Export e cancellazione completa sono sempre possibili dall'account.",
        "Only learning progress: finished lessons and labs, XP, solved exercises and error types — plus email and name for the account. No ads, no advertising tracking, no chat. Export and complete deletion are always available in the account.",
      ),
    },
    {
      q: t("Funktioniert das auch auf dem Tablet oder Handy?", "Funziona anche su tablet o telefono?", "Does it work on a tablet or phone?"),
      a: t(
        "Ja. Mathe Teacher läuft im Browser auf Handy, Tablet und Computer — nichts muss installiert werden. Die Labore sind für Touch-Bedienung gebaut.",
        "Sì. Mathe Teacher funziona nel browser su telefono, tablet e computer — non bisogna installare niente. I laboratori sono pensati per il touch.",
        "Yes. Mathe Teacher runs in the browser on phone, tablet and computer — nothing to install. The labs are built for touch.",
      ),
    },
    {
      q: t("Mein Kind ist schon weiter / noch nicht so weit. Geht das?", "Mio figlio è già più avanti / non ancora a quel punto. Va bene?", "My child is further ahead / not there yet. Is that OK?"),
      a: t(
        "Ja. Der Lernweg ist eine Empfehlung, keine Sperre: Jede Lektion, jedes Labor und jede Übungsrunde ist jederzeit direkt erreichbar. Wer ein Thema schon kann, springt einfach weiter.",
        "Sì. Il percorso è un consiglio, non un blocco: ogni lezione, laboratorio e giro di esercizi è sempre raggiungibile direttamente. Chi un argomento lo sa già, salta avanti.",
        "Yes. The learning path is a recommendation, not a lock: every lesson, lab and exercise round is always directly reachable. If a topic is already known, just skip ahead.",
      ),
    },
  ],
  finalTitle: t(
    "Erste Lektion in einer Minute — ohne Konto",
    "Prima lezione in un minuto — senza account",
    "First lesson in a minute — no account needed",
  ),
  finalText: t(
    "Lass dein Kind die Demo-Lektion ausprobieren und schau dir danach gemeinsam den Lernweg an.",
    "Fai provare a tuo figlio la lezione demo e poi guardate insieme il percorso.",
    "Let your child try the demo lesson, then look at the learning path together.",
  ),
};
