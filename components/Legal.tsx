"use client";

// Privacy e termini DE/IT/EN — testi onesti e semplici, anche per genitori.
// NOTA per il lancio pubblico: inserire nome/contatto del responsabile
// (Betreiber) prima di promuovere il sito; qui non inventiamo dati.
import { ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

interface Section { h: L; p: L[] }

const PRIVACY: Section[] = [
  {
    h: { de: "Kurz gesagt", it: "In breve", en: "In short" },
    p: [{
      de: "Mathe Teacher ist ein kostenloses Lernangebot für die 5. Klasse Gymnasium in Bayern. Es gibt keine Werbung, kein Chat, keine Ranglisten und keine Profilierung. Wir verkaufen keine Daten und geben sie nicht an Werbefirmen weiter.",
      it: "Mathe Teacher è un'offerta gratuita di apprendimento per la 5ª classe del Gymnasium in Baviera. Niente pubblicità, niente chat, niente classifiche, niente profilazione. Non vendiamo dati e non li cediamo a società pubblicitarie.",
      en: "Mathe Teacher is a free learning offer for Year 5 Gymnasium in Bavaria. There are no ads, no chat, no leaderboards and no profiling. We do not sell data or pass it to advertising companies.",
    }],
  },
  {
    h: { de: "Ohne Konto", it: "Senza account", en: "Without an account" },
    p: [{
      de: "Alle Lektionen, Labore und Aufgaben gehen auch ohne Konto. Dein Fortschritt (XP, fertige Lektionen und Labore, Fehler-Statistik, Schulaufgaben) wird dann nur im Browser deines Geräts gespeichert (localStorage) und nicht an uns übertragen. Löschst du die Browserdaten, ist er weg.",
      it: "Tutte le lezioni, i laboratori e gli esercizi funzionano anche senza account. I progressi (XP, lezioni e laboratori completati, statistiche sugli errori, Schulaufgaben) restano allora solo nel browser del tuo dispositivo (localStorage) e non ci vengono trasmessi. Se cancelli i dati del browser, spariscono.",
      en: "All lessons, labs and exercises work without an account too. Your progress (XP, finished lessons and labs, error statistics, Schulaufgaben) is then stored only in your device's browser (localStorage) and is not sent to us. If you delete your browser data, it is gone.",
    }],
  },
  {
    h: { de: "Mit Konto: welche Daten?", it: "Con account: quali dati?", en: "With an account: which data?" },
    p: [
      {
        de: "Für ein Konto brauchen wir nur: eine E-Mail-Adresse, ein Passwort (verschlüsselt gespeichert, wir sehen es nie) oder die Anmeldung über Google, und einen Spitznamen — kein echter Name ist nötig. Dazu kommt dein Lernfortschritt wie oben, damit er auf allen Geräten gleich ist und nicht verloren geht. Beim ersten Anmelden übernehmen wir automatisch den Fortschritt, den du auf diesem Gerät schon geschafft hast.",
        it: "Per un account servono solo: un indirizzo email, una password (salvata cifrata, non la vediamo mai) oppure l'accesso con Google, e un soprannome — il nome vero non serve. In più i progressi di apprendimento come sopra, così restano uguali su tutti i dispositivi e non si perdono. Al primo accesso portiamo automaticamente i progressi già fatti su questo dispositivo.",
        en: "For an account we only need: an email address, a password (stored encrypted, we never see it) or sign-in via Google, and a nickname — no real name is needed. Plus your learning progress as above, so it stays the same on every device and cannot get lost. At first sign-in we automatically carry over the progress you already made on this device.",
      },
      {
        de: "Wenn du dich mit Google anmeldest, erhalten wir von Google deine E-Mail-Adresse und den Namen deines Google-Profils. Mehr fordern wir nicht an.",
        it: "Se accedi con Google, riceviamo da Google il tuo indirizzo email e il nome del tuo profilo Google. Non chiediamo altro.",
        en: "If you sign in with Google, we receive your email address and your Google profile name from Google. We do not ask for anything else.",
      },
      {
        de: "Kinder unter 16 sollten ein Konto nur mit Erlaubnis eines Elternteils erstellen.",
        it: "I ragazzi sotto i 16 anni dovrebbero creare un account solo con il permesso di un genitore.",
        en: "Children under 16 should only create an account with a parent's permission.",
      },
    ],
  },
  {
    h: { de: "Wo liegen die Daten?", it: "Dove stanno i dati?", en: "Where is the data stored?" },
    p: [{
      de: "Konto und Fortschritt liegen in einer Datenbank von Neon in Frankfurt am Main (EU). Die Website selbst wird über Vercel ausgeliefert; dabei fallen technisch notwendige Verbindungsdaten an (z. B. IP-Adresse in Server-Logs), wie bei jeder Website. Für die Anmeldung nutzen wir Cookies, die nur dafür da sind, dich angemeldet zu halten — keine Tracking-Cookies.",
      it: "Account e progressi stanno in un database di Neon a Francoforte sul Meno (UE). Il sito stesso viene fornito tramite Vercel; in questo processo vengono trattati dati di connessione tecnicamente necessari (ad esempio l'indirizzo IP nei log del server), come per ogni sito. Per l'accesso usiamo cookie che servono solo a mantenerti connesso — niente cookie di tracciamento.",
      en: "Account and progress are stored in a Neon database in Frankfurt am Main (EU). The website itself is delivered via Vercel; this involves technically necessary connection data (e.g. IP address in server logs), as with any website. For sign-in we use cookies that only keep you signed in — no tracking cookies.",
    }],
  },
  {
    h: { de: "Deine Rechte", it: "I tuoi diritti", en: "Your rights" },
    p: [{
      de: "In „Mein Konto“ kannst du deine gespeicherten Daten als Datei herunterladen und dein Konto samt Fortschritt selbst löschen. Außerdem hast du die Rechte aus der DSGVO (Auskunft, Berichtigung, Löschung, Widerspruch). Die Kontaktangaben des Betreibers werden vor dem öffentlichen Start hier ergänzt.",
      it: "In «Il mio account» puoi scaricare i tuoi dati salvati come file e cancellare tu stesso account e progressi. Hai inoltre i diritti del GDPR (accesso, rettifica, cancellazione, opposizione). I recapiti del gestore verranno aggiunti qui prima del lancio pubblico.",
      en: "Under “My account” you can download your stored data as a file and delete your account and progress yourself. You also have the rights under the GDPR (access, rectification, erasure, objection). The operator's contact details will be added here before the public launch.",
    }],
  },
];

const TERMS: Section[] = [
  {
    h: { de: "Was Mathe Teacher ist", it: "Che cos'è Mathe Teacher", en: "What Mathe Teacher is" },
    p: [{
      de: "Mathe Teacher ist ein kostenloses, privates Lernangebot für Mathematik in der 5. Klasse Gymnasium in Bayern. Die Inhalte sind original geschrieben und am LehrplanPLUS ausgerichtet; sie ersetzen weder Unterricht noch Schulbücher, und es gibt keine Garantie für bestimmte Noten.",
      it: "Mathe Teacher è un'offerta privata e gratuita per la matematica della 5ª classe del Gymnasium in Baviera. I contenuti sono originali e allineati al LehrplanPLUS; non sostituiscono le lezioni né i libri di testo e non garantiscono voti specifici.",
      en: "Mathe Teacher is a free, private learning offer for Year 5 Gymnasium maths in Bavaria. The content is original and aligned with the LehrplanPLUS; it replaces neither lessons nor textbooks, and no particular grades are guaranteed.",
    }],
  },
  {
    h: { de: "Konto", it: "Account", en: "Account" },
    p: [{
      de: "Ein Konto ist freiwillig und kostenlos. Bitte nimm einen Spitznamen statt deines echten Namens und halte dein Passwort geheim. Kinder unter 16 brauchen die Erlaubnis eines Elternteils. Du kannst dein Konto jederzeit selbst löschen (siehe Datenschutz).",
      it: "L'account è volontario e gratuito. Usa un soprannome invece del nome vero e tieni segreta la password. I ragazzi sotto i 16 anni hanno bisogno del permesso di un genitore. Puoi cancellare il tuo account in qualsiasi momento (vedi Privacy).",
      en: "An account is voluntary and free. Please use a nickname instead of your real name and keep your password secret. Children under 16 need a parent's permission. You can delete your account at any time (see Privacy).",
    }],
  },
  {
    h: { de: "Fair bleiben", it: "Comportamento corretto", en: "Play fair" },
    p: [{
      de: "Bitte nutze Mathe Teacher nur zum Lernen: keine Angriffe auf die Website, keine fremden Konten, kein automatisiertes Auslesen im großen Stil. XP und Fortschritt sind nur für dich da — es gibt keine Ranglisten und keine Preise.",
      it: "Usa Mathe Teacher solo per imparare: niente attacchi al sito, niente account altrui, niente lettura automatizzata su larga scala. XP e progressi sono solo per te — niente classifiche e niente premi.",
      en: "Please use Mathe Teacher only for learning: no attacks on the website, no other people's accounts, no large-scale automated scraping. XP and progress are just for you — there are no leaderboards and no prizes.",
    }],
  },
  {
    h: { de: "Verfügbarkeit und Änderungen", it: "Disponibilità e modifiche", en: "Availability and changes" },
    p: [{
      de: "Wir bemühen uns, dass alles funktioniert, können aber keine ständige Verfügbarkeit versprechen. Inhalte und Funktionen können sich weiterentwickeln; wesentliche Änderungen an diesen Bedingungen machen wir auf dieser Seite sichtbar.",
      it: "Ci impegniamo perché tutto funzioni, ma non possiamo promettere una disponibilità continua. Contenuti e funzioni possono evolvere; le modifiche importanti a questi termini saranno visibili in questa pagina.",
      en: "We try to keep everything working, but cannot promise constant availability. Content and features may evolve; important changes to these terms will be visible on this page.",
    }],
  },
];

export default function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const { p } = useProgress();
  const lang = p.lang;
  const sections = kind === "privacy" ? PRIVACY : TERMS;
  return (
    <article className="legal">
      <h1>{kind === "privacy" ? ui.privacyLink[lang] : ui.termsLink[lang]}</h1>
      <p className="small">Mathe Teacher · 5. Klasse Gymnasium Bayern</p>
      {sections.map((s) => (
        <section key={s.h.de} className="section">
          <h2>{s.h[lang]}</h2>
          {s.p.map((para, i) => <p key={i}>{para[lang]}</p>)}
        </section>
      ))}
    </article>
  );
}
