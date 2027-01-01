# Demo QA checklist

From a blind QA playthrough (New Game to the end of the victim's flat, 24 December 2026), in the order to fix for the Steam demo.

## P1: before the demo ships

- [x] **Station street's left exit:** clicking the far-left pavement walks Frank to the edge and nothing happens; only clicks higher up work. Make the exit cover the whole pavement edge, or trigger it when Frank arrives there.
- [x] **Board: feedback for wrong pairings.** A string that makes nothing gets no reaction. Add a Frank line ("Doesn't tell me anything") or have the string go slack.
- [x] **Board: the obvious pairs.** Players will try these first:
  - bills + cake: no deduction; "Financial hardship" and "Extravagant gifts" already say it, and the X now answers it.
  - Financial hardship + Extravagant gifts: "Was he saving for these?", a question rather than a verdict.
  - Extravagant gifts + Halden robbery: deliberately no deduction. Tying Martin to the robbery is too big a jump for a careful detective after one evening, and too on the nose; the player should make that leap themselves. Watch whether testers read the X here as "he isn't involved".
- [x] **Board: stop post-its landing on other cards.** New post-its appear over the notes that made them; two landed on exactly the same spot, hiding one; notes dropped near the edge get pushed onto other cards. Place new ones in free space.
- [x] **Board: clearing space shouldn't lose deductions.** Moving an input off the board cuts its string and deletes the deduction.
- [ ] **Show when the flat is finished.** Once the key deductions are made, have Frank say it's time for the station.
- [ ] **Anonymous progress tracking:** demo started, left the station, entered the flat, first deduction, reached the police station, verdict chosen. Mention it in the privacy note.

## P2: gameplay and usability

- [x] **Briefing:** mark `leftStation` once the lines are spoken, not when they start (`GreatPortlandStreetExterior.jsx:46`, `setLinesAndSpeak(lines, onSpoken)`). Add a "Head to the victim's flat" note to the notebook's General tab as a backup.
- [x] **Frank's room entry points:** he arrives over the hallway's post table and in front of Maureen in the kitchen.
- [x] **SOCO's patrol** covers a living-room hotspot, so clicking it opens his menu.
- [x] **Residential street:** shorten the walk (about five long walks to the flat) or speed Frank up; save his position, since Continue puts him back at the entrance.
- [x] **Splash screen:** show New Game next to Continue once a save exists, with a confirm before overwriting.
- [x] **Tutorial after a reload:** notebook and board steps showed with those windows closed, HUD clicks were swallowed, and steps 8 and 17 were skipped.
- [x] **String spool:** make it recognisable, and move it off the top-left note slot.
- [x] **Laptop browser:** the search box looks typeable but isn't; history entries can't be clicked; back and forward do nothing; Escape doesn't close the laptop.
- [x] **Locked laptop line:** "I don't know the first thing about him" doesn't fit once you know his name, job and family. Try "I don't know what he'd use as a password".
- [x] **Board close X** sits on top of the evidence-box icon. *Not a bug: the overlay blocks the HUD while the board is open; a stray second click after closing reaches the icon under the X, as in most apps.*
- [x] **Maureen's account as notes:** her key, finding the body, him being on edge, his night-guard job. Only the pills and Sam become notes.

## P3: polish

- [x] "Note added" appears before the line it comes from (the barrier, the savings account).
- [x] Derek's punctuation: "Barriers are on the blink, mate", "Upstanding bloke, he was", "Let's just keep this between us."
- [x] Accessible labels on NPC talk and inspect buttons (Maureen, the SOCO, the constable); hotspot buttons have them.
- [x] Consistent post-it wording: "He worked at Halden Group as a night guard." is a full sentence among two- or three-word post-its.
- [x] Note text should match what Frank says: the savings note says "he'd just opened" it, the bills note mentions the electric being cut off; Frank says neither.
- [x] Check why "Broken ticket barriers" never appears in the board's sidebar.
- [x] The pill count line mentions the bottle before it's been inspected.
- [x] Hide the HUD while the chat options box is open (it overlapped Derek's portrait).
- [x] Sharpen the ticket hall background to match the other scenes.
- [x] Match the intro figure's coat (brown) to Frank's in-game jacket (blue). *Not an issue: the intro figure isn't Frank; he's Dick Mallone, from Stu's first point-and-click game.*
- [ ] Rename the deduction id `innocent-neighbour`; its post-it reads "Culpable neighbour?".

## Narrative

- [x] PC Bartlet lets Frank straight in; give him a line at the tape. *Placeholder: talking to him plays a short welcome (they know each other) until he has a portrait.*
- [x] "He worked at Halden Group as a night guard." restates the work pass. Make it an inference, e.g. "Did he have inside access?" *Decided against: shortened to "Night guard at Halden" (#98).*
- [ ] "Culpable neighbour?" is harsh for a character painted as grieving and well-meaning, unless the suspicion pays off later.
- [x] Tutorial step 26 spells out Derek's motive, teaching players the board hands them answers. Let them reach it themselves. *Its tips now only hint; the rings still show what to pin and string.*
