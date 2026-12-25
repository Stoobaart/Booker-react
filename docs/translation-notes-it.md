# Italian translation notes

Context for anyone translating, reviewing or extending `src/features/i18n/locales/it/`. The English in `locales/en/` is the original: change the Italian to match it, never the other way round.

## Setting and tone

- London, March 2010, at night, in the rain. Frank is a detective. The writing is spare noir: short sentences, dry, not too much said. Keep the Italian just as clipped. Don't explain more than the English does.
- **What stays in English, because the game is set in London:** everything painted into the scenes (signs, posters, the "EVIDENCE" box), and the proper names. That covers people, streets, stations, the pharmacy (Pearce's Chemist), the medicine (Somnoral), sites in the browser history, the newspaper's name (*The Evening Standard*), and titles like "Mrs" before a name.
- The case notes, tabs and headings are Frank's own notes, so they're in Italian.

## Who says what, and how

| Character | Register | Voice |
| --- | --- | --- |
| Frank | Uses *lei* with everyone he questions | Dry, tired, few words; thinks in fragments ("Non è il suo nome.") |
| Derek, the station worker | *Lei* to Frank, but matey: calls him "capo" | Working-class Londoner, defensive, rule-bound, scared for his job |
| The neighbour (Maureen Kelly) | *Lei* | Warm, chatty, protective, guilty; shuts down when pressed |
| The SOCO | *Lei* | Brisk, technical, a briefing |
| The constable | *Lei* | Brief |
| The tutorial | *Tu* to the player | Plain, friendly instructions |

Polite *lei* is written in lowercase, as in modern prose, not "Lei".

## Rules for clues

- **Never reword a clue.** Every name, number, date and quantity that is a fact of the story comes from a placeholder (`{victimFullName}`, `{quantity}`, `{dispensed}`…), so it stays the same in every language. `storyVars.js` holds the language-neutral facts; each locale's `facts.js` holds the ones written differently per language (the date, the sum, the job title). A test checks every locale uses the same placeholders as the English.
- The son's name is the laptop password (`Sam`, never translated). It has to stay hidden from the player until the neighbour lets it slip. A test checks no line of hers before the slip contains `{son}`.
- Keep contradictions: the game wants the player to catch them.

## Decisions worth a second look

These are the places where the Italian couldn't simply follow the English. A native-speaker review should start here.

### Dialogue that needed significant adaptation

- **Derek's "Upstanding bloke he was"** became "Una persona per bene, quello". The English is London slang; the Italian is colloquial but has no regional colour.
- **Derek calls Frank "capo".** That's the Italian for the matey "guv"-style tone his lines have; the English has no single word for it.
- **The neighbour's four approaches** (nice, neutral, pressing) were each written to keep the same gap in tone as the English, so the player can feel the difference. They change how she treats Frank, so the pressing ones must stay clearly pushy and the nice ones clearly kind.
- **Rubbish bags: "Rubbish."** In English it's a pun (rubbish = junk, and "nonsense"). "Spazzatura." keeps only the literal meaning. Frank's dry delivery survives; the pun doesn't.

### Clues that depend on specific wording

- **Deduction `son-matters-most`: "{sonCaps} is key"** became "È {sonCaps} la chiave". In English, "key" hints that the son's name is the password (the key to the laptop). *Chiave* carries the same double meaning, so the hint survives.
- **The calendar:** «S. di ritorno dai nonni» and «Colloqui genitori, ore 19». The initial *S.* has to stay just the initial: the calendar mustn't give away the son's name. A test checks it's there.
- **The prescription:** the quantity, date and owner come from placeholders, and "in data {dispensed}" keeps the date's form. *Intestato a* ("made out to") is the wording that tells the player the bottle isn't the victim's.

### Documents whose inconsistencies had to be preserved

- **The neighbour's account against her later answers.** In her account she says the last time she saw him was "Niente di strano" ("Nothing out of the ordinary"). Asked about his recent behaviour, she says "Nelle ultime settimane non era più lui. Teso." ("He'd not been right these last few weeks. On edge."). Both are kept as strong as the English, so they still clash.
- **How empty the bottle was:** the SOCO says "quasi vuoto" ("near enough empty"); Frank sees "Dentro ne ballano ancora alcune" ("A few still rattling about in it"). Neither one gives a number, as in the English.
- **The newspaper and the browser history** keep their dates, times and the theft's sum (from `facts.theftAmount`), so the timeline lines up as it does in English.

### Ambiguous phrases

- **Deduction `innocent-neighbour`: "Culpable neighbour?"** became "Colpa della vicina?". The English title is a question, not an accusation, and the Italian keeps it open in the same way. The id says "innocent", but players never see ids.
- **Deduction `unexplained-spending`: "Extravagant gifts"** became "Regali di lusso". *Stravaganti* is a false friend ("odd"), so the Italian says what the English means: expensive.
- **"Building society"** became "cassa di risparmio". Italy has no exact match; this is the closest familiar kind of savings bank.
- **The job title "Night Security Guard"** became "Guardia di sicurezza notturna", the plain descriptive form. A real British firm's title would be in English, but it appears in Frank's notes, so it's translated.
- **The tube sign "Mind the gap."** Frank reads it out in English, then gives "Attenzione al vuoto." The sign in the art stays English.

### Not translated with full confidence

- Derek's and the neighbour's slang and idioms. The Italian is idiomatic but neutral, where the English has a London accent in it. A reviewer may want more colour.
- **Tutorial wording and button lengths** were checked on screen at desktop size and on a phone. The wording would still benefit from a player's eye.
- Left the same as English on purpose, because they're names or are already Italian or international: "Tutorial", "Password", "No", "Great Portland St", "Banana", "The Evening Standard", "Il computer", and the neighbour's "{son}?" line.

## Adding to the Italian

- Every key in `en/` must exist in `it/`, with the same placeholders. `locales.test.js` fails otherwise and names the key.
- A string that really is the same in Italian goes in that test's `SAME_IN_ITALIAN` list. Otherwise the test treats it as untranslated.
