// What the people Frank meets say, and what he says to them, by NPC id and talk option id.
// An option's `line` is Frank's choice in the chat box; `replies` and lists of lines play in order.
export default {
  "station-worker": {
    name: "Derek the station worker",
    unknownName: "Station worker",
    inspect: ['The station worker. His name tag says "Derek".'],
    "good-evening": { line: "Good evening", replies: ["Evenin', sir."] },
    barriers: {
      line: "Hi, I can't get past the barriers, can you help?",
      replies: [
        "Barriers are on the blink, mate.",
        "I'm working on it, you'll have to wait. And no, I can't manually override it as it's my neck on the line.",
      ],
    },
    "ask-about-clive": {
      line: "I read about the guy that was fired for letting people out",
      replies: ["Yeah, {clive}. Upstanding bloke, he was."],
    },
    "what-would-clive-do": {
      line: "C'mon, what would {clive} do?",
      replies: ["You're right, rules be damned, I'm doing this for {clive}."],
    },
    goodbye: { line: "Goodbye", replies: ["Take care."] },
    released: ["Let's just keep this between us."],
  },

  neighbour: {
    name: "Neighbour",
    "shut-down": ["I've told you all I'm going to. Please, just leave me be."],
    account: [
      "You're the one who found him?",
      "{neighbourFirstName}. I'm across the landing. We were neighbours first, and friends after. Good friends, by the end.",
      "Once or twice a week we'd have a pot of tea, his place or mine. A natter, nothing more.",
      "He gave me a spare key. You do, don't you, with someone you trust.",
      "I hadn't seen him for a couple of days. That's not like him. Not a peep through the wall.",
      "So I let myself in. The smell hit me in the hall. And there he was, slumped on the sofa.",
      "I knew straight off. I didn't go near him, I couldn't. I went back out and rang you lot.",
      "Last time I saw him he was round mine for a cuppa, same as ever. Nothing out of the ordinary.",
    ],
    "their-friendship": {
      line: "Ask about the two of them",
      nice: {
        line: "Sounds like you two looked out for each other.",
        reply: "We did. I'd take him round a plate on a Sunday, and he'd put up my shelves and fix my telly.",
      },
      neutral: {
        line: "How well did you know him?",
        reply: "Well enough. It was nods on the stairs to start with, then tea, then... friends.",
      },
      pressing: {
        line: "A key to a man's flat. That's more than neighbourly.",
        reply: "And what's that supposed to mean? He was my friend. That's all he was.",
      },
      then: [
        "It crept up on us, I suppose. Eleven years across a landing. You get close.",
        "That's why he gave me the key. He trusted me, and I trusted him.",
      ],
    },
    "recent-behaviour": {
      line: "Ask how he'd been lately",
      nice: { line: "Had he seemed himself lately? You'd have noticed, if anyone did.", reply: "You're right, I did." },
      neutral: { line: "Did you notice any change in him?", reply: "Now you mention it." },
      pressing: {
        line: "Something was going on with him. What was it?",
        reply: "Don't take that tone with me. I'm not one of your suspects.",
      },
      then: {
        onEdge: "He'd not been right these last few weeks. On edge.",
        jumpy: "Jumpy. Miles away half the time. He'd stop in the middle of a sentence and look at the door.",
        askedStraight: "I asked him straight out, what's the matter, {victimFirstName}? He laughed it off. Said it was work, said it was nothing.",
        askedBriefly: "I asked him about it. He said it was nothing.",
      },
    },
    work: {
      line: "Ask about his work",
      nice: { line: "Did he ever talk to you about his job?", reply: "Now and then, over a cuppa." },
      neutral: { line: "What did he do for a living?", reply: "He worked nights." },
      pressing: { line: "Where did he work? I need specifics.", reply: "Specifics? I was his neighbour, not his boss." },
      then: [
        "Security guard, nights. Somewhere in the City, one of the money places. A bank, I think.",
        "He never said which, and I never asked what he did there. You don't, do you?",
      ],
    },
    family: {
      line: "Ask about his family",
      nice: { line: "Was there anyone he was close to? Family?", reply: "Oh, yes." },
      neutral: { line: "Did he have any family?", reply: "He did." },
      pressing: { line: "There's a kid's bedroom in there. Whose is it?", reply: "His son's, obviously. You've got eyes, haven't you?" },
      then: [
        "He's got a son. Lovely boy. I've had him round mine for squash and biscuits more times than I can count.",
        "That boy was everything to him. Everything. He'd talk about him for hours.",
        "Whatever else, he was a devoted dad. Nobody could say otherwise.",
      ],
    },
    "show-pill-bottle": {
      line: "Show her the pill bottle",
      lines: [
        "This was on the table by him. It's made out to {neighbourName}. Recognise it?",
        "Oh... that's mine.",
        "I gave him those. He'd been having trouble sleeping, and I had a spare prescription.",
        "I gave him the whole bottle. It was unopened. I thought he'd just take one now and then, when he needed it.",
        "I never thought... I didn't think anything like this would happen.",
        "Why give him the whole bottle? Why not just a couple of tablets?",
      ],
      nice: {
        line: "You were trying to help him, weren't you?",
        reply: "Of course I was. He'd been having trouble sleeping for a while. I had a spare prescription and thought it might help. I didn't see the harm.",
      },
      neutral: {
        line: "You thought giving him the whole bottle was appropriate?",
        reply: "I suppose I didn't really think it through. I wasn't using them any more. I thought he'd take one when he couldn't sleep.",
      },
      pressing: {
        line: "You handed someone else an entire bottle of prescription medication?",
        reply: "I know how it sounds! I wasn't trying to hurt him. He was my friend. I was only trying to help.",
      },
      // Won round, she lets the boy's name slip
      revealed: [
        "I just wanted to help him. He was having such a hard time lately...",
        "And what am I supposed to tell {son}? How do I explain that I gave his dad those tablets?",
        "{son}?",
        "...I've said too much. I'd like you to go now, please. I'm not saying anything else.",
      ],
      closedUp: [
        "And what am I supposed to tell his boy? I can't have him thinking I did this to his dad...",
        "...No. I'm not doing this, not with you. I'd like you to go now, please.",
      ],
    },
  },

  soco: {
    name: "Scene of crime officer",
    script: [
      "What've we got?",
      "Looks like an overdose. Prescription bottle by the sofa, near enough empty, and a glass of water on the table.",
      "No sign of a struggle. Nothing broken, no marks on him I can see.",
      "That's first impressions, mind. We're still processing, and I'm not calling it till the post-mortem's back.",
    ],
  },

  constable: {
    name: "Police constable",
    inspect: ["PC Bartlet, he's close to retirement."],
    script: [
      "Evening, Bartlet.",
      "Frank! Thought they might send you. Go on up, the SOCO's already inside.",
    ],
  },
};
