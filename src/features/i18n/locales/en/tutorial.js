// The tutorial's tips, by step id (features/tutorial/data/tutorialSteps.js); a step with several targets has one each
export default {
  welcome: "London, 2010. You're Frank. Let's learn the ropes.",
  walk: "Click anywhere on the floor to walk there.",
  "click-newspaper": "The cursor points at things you can use. Click the newspaper.",
  "inspect-newspaper": {
    icon: "The magnifying glass takes a closer look. Then click each article.",
    paper: "There's something useful in the paper. Look again, and click each article.",
  },
  "note-toast": {
    toast: "When you find something important, a note pops up here. Click it.",
    button: "Frank notes down what he finds. Open his notebook.",
  },
  "notebook-page": "Your notebook keeps everything Frank learns, by place.",
  "notebook-tabs": "Each case gets its own tab.",
  "close-notebook": "Close it for now.",
  "notebook-button": "Open it again any time from here.",
  "to-ticket-hall": "Head up the stairs to the ticket hall.",
  "try-barrier": "That's the way out. Try the ticket barriers.",
  "click-derek": "The station worker might help. Click him.",
  "inspect-derek": {
    icon: "You can inspect people too.",
    derek: "Click him, then the magnifying glass.",
  },
  "talk-derek": {
    icon: "Now click the mouth to talk to him.",
    derek: "Click Derek, then the mouth, to talk to him.",
  },
  "ask-barriers": {
    chat: "Choose what Frank says. Ask about the barriers.",
    mouth: "Ask Derek about the barriers. Click the mouth to talk.",
    derek: "Ask Derek about the barriers. Click him to talk.",
  },
  "talk-notes": "What people tell you is noted down too.",
  "say-goodbye": "He won't budge. Say goodbye for now.",
  "open-board": "Time to think. Open your deductions board.",
  "board-sidebar": "Your notes wait here. Pin them on the cork to piece things together.",
  "pin-newspaper": "Drag the sacked Tube worker onto the board.",
  "pin-derek": "Now pin Derek.",
  "tie-string": "Click the spool for string, then click one note, then the other.",
  "post-it": "Clues that connect make a deduction. Deductions give Frank new things to say.",
  "close-board": "Close the board.",
  "ask-about-clive": {
    chat: "Ask Derek about {clive}.",
    mouth: "Ask Derek about {clive}. Click the mouth to talk.",
    derek: "Ask Derek about {clive}. Click him to talk.",
  },
  "chain-deduction": {
    goodbye: "Say goodbye, then think it over.",
    pin: "Pin the note about Derek's fear.",
    string: "Now string his fear to your post-it. Deductions can build on each other.",
    open: "Derek respected {clive}, but he's scared of ending up like him. Open your board.",
  },
  "persuade-derek": {
    chat: "Now persuade him.",
    mouth: "Now persuade him. Click the mouth to talk.",
    derek: "Now persuade him. Click him to talk.",
    gate: "The gate's open. Off you go.",
  },
  finish: "You know the ropes now. Head on through the gate, Frank.",
  // Shared by several steps
  openBoard: "Open your deductions board.",
  closeBoardFirst: "Close the board for now.",
};
