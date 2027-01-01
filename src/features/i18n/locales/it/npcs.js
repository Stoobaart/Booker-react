// Everyone addresses Frank with "lei", and he them: he's a detective on duty, they're strangers
export default {
  "station-worker": {
    name: "Derek, l'addetto di stazione",
    unknownName: "Addetto di stazione",
    inspect: ["L'addetto di stazione. Sul cartellino c'è scritto «Derek»."],
    "good-evening": { line: "Buonasera", replies: ["'Sera, signore."] },
    barriers: {
      line: "Salve, non riesco a passare i tornelli, mi può aiutare?",
      replies: [
        "I tornelli fanno le bizze, capo.",
        "Ci sto lavorando, deve aspettare. E no, non posso sbloccarli a mano, perché se va storto qualcosa a rimetterci il collo sono io.",
      ],
    },
    "ask-about-clive": {
      line: "Ho letto di quel tizio licenziato per aver fatto uscire la gente",
      replies: ["Già, {clive}. Una persona per bene, quello."],
    },
    "what-would-clive-do": {
      line: "Andiamo, cosa farebbe {clive}?",
      replies: ["Ha ragione, al diavolo le regole, lo faccio per {clive}."],
    },
    goodbye: { line: "Arrivederci", replies: ["Stia bene."] },
    released: ["Che resti tra noi, eh."],
  },

  neighbour: {
    name: "Vicina",
    "shut-down": ["Le ho detto tutto quello che avevo da dire. La prego, mi lasci in pace."],
    account: [
      "È stata lei a trovarlo?",
      "{neighbourFirstName}. Abito di fronte, sul pianerottolo. Prima eravamo vicini, poi amici. Buoni amici, alla fine.",
      "Una o due volte a settimana ci facevamo una teiera di tè, da lui o da me. Quattro chiacchiere, niente di più.",
      "Mi aveva dato una chiave di riserva. Lo si fa, no, con qualcuno di cui ci si fida.",
      "Erano un paio di giorni che non lo vedevo. Non è da lui. Neanche un rumore dall'altra parte del muro.",
      "Così sono entrata con la chiave. L'odore mi ha investita già nell'ingresso. E lui era lì, accasciato sul divano.",
      "L'ho capito subito. Non mi sono avvicinata, non ce la facevo. Sono uscita e ho chiamato voialtri.",
      "L'ultima volta che l'ho visto era da me per una tazza di tè, come sempre. Niente di strano.",
    ],
    "their-friendship": {
      line: "Chiedi di loro due",
      nice: {
        line: "Sembra che vi prendeste cura l'uno dell'altra.",
        reply: "Proprio così. La domenica gli portavo un piatto caldo, e lui mi montava le mensole e mi aggiustava la televisione.",
      },
      neutral: {
        line: "Quanto lo conosceva bene?",
        reply: "Abbastanza. All'inizio ci si salutava sulle scale, poi il tè, poi... amici.",
      },
      pressing: {
        line: "La chiave di casa di un uomo. È più che buon vicinato.",
        reply: "E questo che cosa vorrebbe dire? Era mio amico. Nient'altro.",
      },
      then: [
        "È successo piano piano, immagino. Undici anni sullo stesso pianerottolo. Ci si affeziona.",
        "Per questo mi aveva dato la chiave. Lui si fidava di me, e io di lui.",
      ],
    },
    "recent-behaviour": {
      line: "Chiedi come stava ultimamente",
      nice: {
        line: "Le era sembrato quello di sempre, ultimamente? Se c'è qualcuno che l'avrebbe notato, è lei.",
        reply: "Ha ragione, l'ho notato.",
      },
      neutral: { line: "Ha notato qualche cambiamento in lui?", reply: "Adesso che me lo chiede..." },
      pressing: {
        line: "Gli stava succedendo qualcosa. Che cosa?",
        reply: "Non usi quel tono con me. Non sono una delle sue sospettate.",
      },
      then: {
        onEdge: "Nelle ultime settimane non era più lui. Teso.",
        jumpy: "Nervoso. Con la testa altrove, metà del tempo. Si fermava a metà frase e guardava la porta.",
        askedStraight: "Gliel'ho chiesto chiaro e tondo: cos'hai, {victimFirstName}? Ci ha riso sopra. Ha detto che era il lavoro, che non era niente.",
        askedBriefly: "Gliel'ho chiesto. Mi ha detto che non era niente.",
      },
    },
    work: {
      line: "Chiedi del suo lavoro",
      nice: { line: "Le parlava mai del suo lavoro?", reply: "Ogni tanto, davanti a una tazza di tè." },
      neutral: { line: "Che lavoro faceva?", reply: "Lavorava di notte." },
      pressing: { line: "Dove lavorava? Mi servono dettagli precisi.", reply: "Dettagli precisi? Ero la sua vicina, non il suo capo." },
      then: [
        "Guardia di sicurezza, di notte. Da qualche parte nella City, in uno di quei posti dove girano i soldi. Una banca, credo.",
        "Non mi ha mai detto quale, e io non gli ho mai chiesto cosa facesse lì. Non si chiede, no?",
      ],
    },
    family: {
      line: "Chiedi della sua famiglia",
      nice: { line: "C'era qualcuno a cui era legato? Dei familiari?", reply: "Oh, sì." },
      neutral: { line: "Aveva famiglia?", reply: "Sì, ce l'aveva." },
      pressing: { line: "Di là c'è una cameretta da bambino. Di chi è?", reply: "Di suo figlio, mi pare ovvio. Gli occhi ce li ha, no?" },
      then: [
        "Ha un figlio. Un ragazzo d'oro. L'avrò avuto da me per un succo e qualche biscotto più volte di quante ne possa contare.",
        "Quel ragazzo era tutto per lui. Tutto. Ne parlava per ore.",
        "Qualunque altra cosa si dica, era un padre devoto. Nessuno potrebbe sostenere il contrario.",
      ],
    },
    "show-pill-bottle": {
      line: "Mostrale il flacone di pillole",
      lines: [
        "Questo era sul tavolino, accanto a lui. È intestato a {neighbourName}. Lo riconosce?",
        "Oh... è mio.",
        "Gliele ho date io. Faceva fatica a dormire, e io avevo una ricetta in più.",
        "Gli ho dato il flacone intero. Non era mai stato aperto. Pensavo che ne avrebbe presa una ogni tanto, quando ne aveva bisogno.",
        "Non avrei mai pensato... Non pensavo che potesse succedere una cosa del genere.",
        "Perché dargli il flacone intero? Perché non solo un paio di compresse?",
      ],
      nice: {
        line: "Cercava di aiutarlo, non è vero?",
        reply: "Ma certo. Era da un po' che faceva fatica a dormire. Avevo una ricetta in più e ho pensato che potesse servirgli. Non ci vedevo niente di male.",
      },
      neutral: {
        line: "Le è sembrato opportuno dargli il flacone intero?",
        reply: "Forse non ci ho pensato abbastanza. Io non le prendevo più. Pensavo che ne avrebbe presa una quando non riusciva a dormire.",
      },
      pressing: {
        line: "Ha messo in mano a un'altra persona un intero flacone di farmaci con obbligo di ricetta?",
        reply: "Lo so come suona! Non volevo fargli del male. Era mio amico. Volevo solo aiutarlo.",
      },
      revealed: [
        "Volevo solo aiutarlo. Stava passando un periodo così difficile...",
        "E adesso cosa dovrei dire a {son}? Come gli spiego che le pillole a suo padre gliele ho date io?",
        "{son}?",
        "...Ho parlato troppo. Adesso vorrei che se ne andasse, per favore. Non dico nient'altro.",
      ],
      closedUp: [
        "E adesso cosa dovrei dire al suo ragazzo? Non posso lasciargli credere che sia stata io a fare questo a suo padre...",
        "...No. Non ne parlo, non con lei. Adesso vorrei che se ne andasse, per favore.",
      ],
    },
  },

  soco: {
    name: "Agente della scientifica",
    script: [
      "Cosa abbiamo?",
      "Sembra un'overdose. Un flacone di farmaci accanto al divano, quasi vuoto, e un bicchiere d'acqua sul tavolino.",
      "Nessun segno di colluttazione. Niente di rotto, nessun segno su di lui, per quel che vedo.",
      "Badi, sono solo prime impressioni. Stiamo ancora facendo i rilievi, e non mi sbilancio finché non arriva l'autopsia.",
    ],
  },

  constable: {
    name: "Agente di polizia",
    inspect: ["L'agente Bartlet. Gli manca poco alla pensione."],
    script: [
      "Buonasera, Bartlet.",
      "Frank! Immaginavo che mandassero lei. Salga pure, la scientifica è già dentro.",
    ],
  },
};
