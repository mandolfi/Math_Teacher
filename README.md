# Mathe Teacher (nome provvisorio)

Matematica interattiva per la **5ª classe del Gymnasium bavarese** (LehrplanPLUS G9).
Lezioni brevi con animazioni a passi e numeri veri, laboratori-challenge manipolabili,
esercizi generati con diagnosi dell'errore specifico. Lingue: **DE** (default), IT, EN —
i termini scolastici restano in tedesco.

## Stato: Fase 1 (locale)

- Landing, mappa dei 7 Lernbereiche (5.1.1 attivo, gli altri "in arrivo")
- Blocco **5.1.1** completo: 4 lezioni, laboratorio «Retta numerica viva» (3 round, 60 XP),
  esercizi generati (6 tipi × 3 livelli) con feedback diagnostico
- Progressi in `localStorage` (XP, lezioni, laboratorio, statistiche errori), azzerabili dalla mappa
- Nessun login, nessuna risorsa esterna (fase 3 del PRD)

## Avvio locale

```bash
npm install
npm run dev     # http://localhost:3200
npm test        # test del motore matematico (node --test)
npm run build && npm start   # produzione locale, porta 3200
```

## Struttura

- `lib/content.ts` — contenuti come dati strutturati (blocchi, lezioni, animazioni):
  i blocchi successivi si aggiungono qui senza toccare le pagine
- `lib/math.ts` — motore matematico puro: generazione esercizi verificati, diagnosi errori
- `lib/i18n.ts` — testi interfaccia e feedback DE/IT/EN
- `lib/progress.tsx` — stato progressi + lingua (localStorage)
- `app/` — landing `/`, mappa `/kurs`, lezioni `/lektion/[id]`, laboratorio `/labor`, esercizi `/uebungen`
- `components/` — header, renderer SVG (retta numerica, Stellenwert, Betrag), animazione a passi
- `tests/math.test.ts` — test del motore

PRD completo: `~/workspace/your_files/prd-matematica-classe-5/PRD-matematica-classe-5.md`
