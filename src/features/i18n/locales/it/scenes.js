// Signs and posters in the backgrounds stay in English, as Frank sees them: he reads them as they are
export default {
  platform: {
    newspaper: {
      name: "Giornale",
      description: "Un giornale piegato, lasciato sulla panchina",
      title: "The Evening Standard",
      date: "Giovedì 4 marzo 2010",
      housing: {
        headline: "IL SINDACO PROMETTE MIGLIAIA DI NUOVE CASE",
        body: "Il sindaco di Londra si è impegnato a costruire migliaia di nuove case in tutta la capitale, mentre i prezzi alle stelle rendono una casa propria un miraggio per la maggior parte dei londinesi e il numero di chi dorme per strada torna a salire. «Nessuno dovrebbe essere costretto dai prezzi a lasciare la città in cui è cresciuto», ha dichiarato il sindaco. Le associazioni per il diritto alla casa hanno accolto con favore la promessa, ma hanno chiesto quando partiranno i cantieri.",
      },
      cyber: {
        headline: "LE SOCIETÀ DELLA CITY INVESTONO MILIONI IN SICUREZZA INFORMATICA",
        body: "Banche e società d'investimento dello Square Mile spendono più che mai per proteggere i propri sistemi informatici, dopo un anno di attacchi online sempre più audaci. Gli addetti ai lavori prevedono che i budget raddoppieranno entro il 2012. «Il rapinatore di banche moderno non ha bisogno di un passamontagna», ha detto un analista. «Gli bastano un portatile e un pomeriggio tranquillo.»",
      },
      sacked: {
        headline: "DIPENDENTE DELLA METRO LICENZIATO PER AVER FATTO USCIRE I PASSEGGERI BLOCCATI",
        body: "Un dipendente della metropolitana di Londra è stato licenziato per aver aperto a mano i tornelli della stazione di Great Portland Street, rimasti guasti, facendo uscire senza pagare i passeggeri bloccati all'interno. {clive} {cliveSurname}, da 19 anni in servizio nella metropolitana, ha dichiarato che «non avrebbe lasciato la gente chiusa là sotto tutta la notte». La direzione ha risposto che le regole sono regole e che la questione è chiusa.",
      },
      notRelevant: "Interessante, ma non c'entra granché.",
      thisStation: "È successo proprio in questa stazione.",
    },
    "broken-camera": {
      name: "Telecamera di sicurezza rotta",
      lines: ["Sembra fuori uso.", "La metropolitana non è più quella di una volta."],
    },
    "litter-poster": { name: "Manifesto contro i rifiuti", lines: ["Immagino che nessuno li guardi, questi."] },
    "mind-the-gap-poster": { name: "Manifesto «Mind the gap»", lines: ["Mind the gap. Attenzione al vuoto."] },
    "far-posters": { name: "Manifesti", lines: ["Niente di interessante."] },
  },

  ticketHall: {
    barrierLocked: [
      "Il tornello mi ha risputato fuori la tessera.",
      "Quel tizio in divisa potrebbe farmi passare.",
    ],
  },

  exterior: {
    firstExit: [
      "Un'altra notte di pioggia a Londra.",
      "Mi hanno assegnato una morte sospetta. Vittima di sesso maschile, trovata nel suo appartamento.",
      "I primi agenti arrivati sul posto vogliono che un detective dia un'occhiata.",
      "Non è lontano. Togliamoci il pensiero.",
    ],
    wrongWay: ["Per quanto mi piacerebbe una passeggiata a Regent's Park, la scena del crimine è dall'altra parte."],
  },

  residentialStreet: {
    alley: ["Nessun motivo per andare di qua, la scena del crimine è proprio qui."],
    "front-door": {
      name: "Porta d'ingresso",
      boardedUp: "Degrado. Un altro cancro di Londra.",
      wrongAddress: "Non è questo l'indirizzo.",
    },
    "to-let-board": {
      name: "Il cartello TO LET",
      lines: ["Un'altra casa sfitta.", "Quando capiranno che la gente non può più permettersi questi affitti?"],
    },
    "cash-machine": { name: "Il bancomat", lines: ["Per me non cambia niente, in un senso o nell'altro."] },
    "rubbish-bags": { name: "Sacchi della spazzatura", lines: ["Spazzatura."] },
    "more-rubbish-bags": { name: "Altri sacchi della spazzatura", lines: ["Altra spazzatura."] },
    mattress: {
      name: "Il materasso",
      lines: ["Rifiuti abbandonati. Non abbiamo tempo per stare dietro anche a questo.", "Magari a qualcuno farà comodo."],
    },
  },

  hallway: {
    "hall-table-post": {
      name: "La posta sul tavolino dell'ingresso",
      lines: [
        "La posta di una settimana. Bollette scadute, due delle quali ultimi solleciti in rosso.",
        "E in cima, una lettera della cassa di risparmio su un conto per un bambino, con tanto di libretto.",
        "Strano continuare a versarci soldi quando non riesci a pagare la luce.",
      ],
    },
  },

  livingRoom: {
    "victim-body": {
      name: "Il corpo",
      lines: [
        "Accasciato all'indietro sul divano, la testa ciondoloni da un lato. Come se si fosse appisolato davanti alla tele.",
        "Nessun segno su di lui, per quel che vedo. Niente lividi, niente strappi.",
        "E niente di rovesciato. Se c'è stata una colluttazione, non è avvenuta qui dentro.",
      ],
    },
    glass: {
      name: "Il bicchiere",
      lines: ["Un bicchiere d'acqua, quasi vuoto.", "Proprio accanto alle compresse. Qualcosa per mandarle giù."],
    },
    tablets: {
      name: "Le compresse",
      lines: [
        "Compresse. {loose} sparse sul tavolino, piccole e bianche.",
        "Le stesse delle {inBottle} rimaste in quel flacone. {remaining} in tutto.",
      ],
    },
    "id-card": {
      name: "Il tesserino di lavoro",
      lines: [
        "Un tesserino di lavoro. {victimFullName}, {jobTitle}, {employer}.",
        "C'è la sua foto. La stessa faccia che è sul divano, solo meno grigia.",
      ],
      pickup: ["Il tesserino di lavoro di {victimFullName}. Questo lo tengo io."],
    },
    "pill-bottle": {
      name: "Il flacone di pillole",
      lines: [
        "Un flacone di farmaci, proprio accanto alla sua mano. Dentro ne ballano ancora alcune.",
        "{medicine}, di {pharmacy}. Intestato a {prescriptionOwner}.",
        "Non è il suo nome.",
        "{quantity} compresse, dispensate in data {dispensed}.",
      ],
      pickup: ["{medicine}, intestato a {prescriptionOwner}. Non è il suo nome.", "Questo viene con me."],
    },
    "family-photograph": {
      name: "La foto di famiglia",
      lines: [
        "Lui e un ragazzino, in un parco da qualche parte, tutti e due sorridenti.",
        "Lo stesso ragazzino è nelle foto di scuola. Suo figlio, direi. Lo teneva dove poteva vederlo.",
      ],
      onceNamed: ["Lui e {son}, in un parco da qualche parte, tutti e due sorridenti.", "Teneva il ragazzo dove poteva vederlo."],
    },
    laptop: { name: "Il portatile" },
    bedding: {
      name: "Le coperte",
      lines: [
        "Un piumone e un cuscino, arrotolati in un angolo.",
        "Qualcuno dormiva su quel divano. Lui, ci scommetterei, non un ospite.",
      ],
    },
  },

  laptop: {
    theftHeadline: "Rubati 4,2 milioni di sterline dal caveau della {employer}",
    "3-march": {
      day: "Mercoledì 3 marzo",
      noArrests: "Furto alla {employer}: ancora nessun arresto dopo tre settimane",
      appeal: "Colpo alla {employer}: la polizia rinnova l'appello",
      weather: "Meteo Londra: pioggia per tutta la settimana",
    },
    "28-february": {
      day: "Domenica 28 febbraio",
      howTaken: "Come sono spariti {theftAmount} da un caveau della City?",
      whatWeKnow: "Colpo alla {employer}: cosa sappiamo finora",
      football: "Il calcio del sabato: risultati e cronache",
    },
    "24-february": {
      day: "Mercoledì 24 febbraio",
      insurers: "Furto al caveau: le assicurazioni della {employer} pagheranno",
      staffQuestioned: "Furto alla {employer}: la polizia interroga il personale",
    },
    "16-february": {
      day: "Martedì 16 febbraio",
      overnight: "Spariti in una notte {theftAmount} dalla {employer}",
      tvListings: "Programmi TV: stasera",
    },
  },

  kitchen: {
    "pedal-bin": {
      name: "La pattumiera a pedale",
      lines: ["Due bottiglie di whisky vuote, roba da quattro soldi.", "E una fotografia, strappata in mille pezzi. Qualcuno faceva sul serio."],
    },
    fridge: {
      name: "Il frigo",
      lines: [
        "Qui dentro non c'è quasi niente, a parte una torta di compleanno. E non viene da un supermercato.",
        "Due piani, blu e rossa, una stella d'oro in cima, le candeline che aspettano. Questa viene da una vera pasticceria.",
        "Per il suo ragazzo, direi. Qualcuno ci ha speso dei bei soldi.",
      ],
    },
    cupboards: {
      name: "Le credenze",
      lines: [
        "Una scatola di fagioli, qualche bustina di tè e un barattolo di marmellata. Tutto a marchio del supermercato.",
        "Roba che si conserva. Niente comprato per il piacere di comprarlo.",
      ],
    },
    calendar: {
      name: "Il calendario",
      lines: [
        "Un calendario. Una data cerchiata di rosso, e un paio di cose scritte a biro.",
        "«S. di ritorno dai nonni.» E più avanti: «Colloqui genitori, ore 19.»",
        "Insomma, stava segnando le cose per le settimane a venire.",
      ],
    },
  },

  bedroom: {
    computer: {
      name: "Il computer",
      lines: ["Un computer nuovo di zecca, con lo screensaver ancora acceso.", "Roba da un paio di migliaia di sterline, in un appartamento come questo."],
    },
    posters: {
      name: "I poster",
      lines: ["Calcio, un gruppo musicale, un film.", "La camera di un ragazzino. O di qualcuno che non è mai cresciuto."],
    },
    certificate: {
      name: "L'attestato",
      lines: ["Un attestato, incorniciato. «Risultato eccezionale», c'è scritto.", "Qualcuno ne andava fiero."],
    },
    drawings: {
      name: "I disegni",
      lines: ["Disegni a pastello. Una casa, e un uomo che tiene per mano un bambino.", "Qualcuno li ha conservati."],
    },
    schoolwork: {
      name: "I compiti",
      lines: ["Quaderni. Operazioni, segnate giuste in rosso, fino in fondo alla pagina.", "I compiti di qualcuno."],
    },
  },
};
