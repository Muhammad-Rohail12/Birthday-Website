/* =========================================================================
   config.js  ·  "Your Name in Lights"  ·  Birthday-Website V3
   -------------------------------------------------------------------------
   EVERYTHING you can change lives in this one file: her name, your photos,
   the song, your message and every word on the screen. You never need to
   touch any other file.

   How to edit safely (no coding needed):
   1. Change only the words between the quote marks "like this".
      Apostrophes are fine inside them:  "I'm here"  works.
   2. Keep the commas at the ends of lines exactly where they are.
   3. Your message (part 7) sits between two backticks  `  ...  `
      Type it line by line. Leave ONE empty line to start a new card.
      Never type a backtick inside it.
   4. Save, then open  index.html?preview  in your browser. It skips the
      countdown and lists "rehearsal notes" if anything needs fixing.
   5. Lines that start with // are notes for you. The page ignores them.
   ========================================================================= */
window.BDAY_CONFIG = {

  /* ---------- 1. Who it's for --------------------------------------------- */
  name: "Brother",       // his name, the way you'd write it in a sentence
  nickname: "Zafar Iqbal", // what you call him. "" = use his name instead
  lights: "",            // what the sign spells at the big moment.
                         // "" = her name. Up to 20 letters; spaces allowed.
                         // Examples: "BAABYY", "HBD BABY". Two words can wrap to two lines.
  portrait: "assets/images/person.png",   // her picture for the "Starring" slide. "" = none

  /* ---------- 2. Who it's from -------------------------------------------- */
  from: "Muhammad Rohail", // your name. "" = your name is never shown anywhere
  replyLink: "",         // optional: a link she can tap at the very end to message you,
                         // e.g. "https://wa.me/6281234567890". "" = no button

  /* ---------- 3. Dates and clocks ----------------------------------------- */
  birthdayDate: "",      // optional, written "YYYY-MM-DD", e.g. "2026-12-01".
                         // Before midnight of that day the page stays locked and shows
                         // a countdown. "" = never locked.
                         // Testing? Open index.html?preview to skip the lock.
  locale: "en-US",       // how dates are written: "en-US", "en-GB", "id-ID", ...
  clock: "12h",          // "12h" shows 12:03 AM, "24h" shows 00:03

  /* ---------- 4. The cake -------------------------------------------------- */
  age: null,             // optional. A number like 24 puts number candles "2" and "4"
                         // on the cake. null = plain candles instead
  candles: 5,            // how many plain candles when age is null (1 to 9)

  /* ---------- 5. Photos (1 to 12, any shape) ------------------------------- */
  // Every photo is shown whole, never cropped. "caption" is optional: "" = none.
  // The photo files in this folder use the .jpeg extension. To add a photo,
  // put it in assets/images, copy the example line below, remove the // in
  // front of it and change the file name.
  // To remove a photo, delete its line.
  photos: [
    { src: "assets/images/photo1.jpeg", caption: "" },
    { src: "assets/images/photo2.jpeg", caption: "" },
    { src: "assets/images/photo3.jpeg", caption: "" },
  ],

  /* ---------- 6. Music ----------------------------------------------------- */
  music: {
    src: "assets/audio/hbd.mp3",   // "" = no music at all
    volume: 0.9,                   // 0 (silent) to 1 (full)
    // At the big moment the room sings "happy birthday dear ..." and her name
    // lights up exactly on the name. These three numbers fit hbd.mp3 only.
    // Using another song? Leave them alone: when your song is a different
    // length, the page notices and restarts your song from the top instead.
    nameAt: 50.36,                 // the second where hbd.mp3 sings the name
    beat: 0.673,                   // seconds per beat (89 beats a minute)
    songLength: 77.45              // how long hbd.mp3 is, in seconds
  },

  /* ---------- 7. Your message ---------------------------------------------- */
  // One line here = one line on a card. An EMPTY line starts the next card.
  // Up to 5 lines fit on a card; a longer card is split into smaller cards for you.
  // No empty lines at all? Then the lines are grouped into cards of about 3.
  // Every word is shown exactly as you type it.
  message: `
Happy Birthday Bhai

Zafar Iqbal

May this year bring you
happiness, success and good health

Keep shining and
achieving your dreams

Happy Birthday, Brother!
`,

  /* ---------- 8. Analytics (optional) -------------------------------------- */
  googleAnalyticsId: "G-8SQ2H9J48M",   // "" = no tracking script is loaded at all

  /* ---------- 9. Every word on the screen ---------------------------------- */
  // Reword or translate anything below. Words in {curly braces} are filled in
  // for you, so keep them as they are:
  //   {name} {nickname} {from} {lights} {age} {time} {date} {n} {total}
  // A line that uses {from} is simply not shown while "from" (part 2) is "".
  ui: {
    meta: {
      title: "Happy birthday, {name}"                     // the browser tab
    },
    chrome: {                                             // the thin bar at the top
      slate: "Scene {n} of {total}",
      soundHint: "(Sound on, if you can)",
      pauseMusic: "Pause music",
      playMusic: "Play music"
    },
    countdown: {                                          // only if birthdayDate is in the future
      slug: "INT. A DARK ROOM — NOT YET",
      lead: "Not yet, {nickname}.",
      line: "This room opens at midnight on your birthday.",
      oneDay: "{n} DAY",                                  // shown before the clock: 1 DAY 03:14:09
      manyDays: "{n} DAYS",                               // 2 DAYS 03:14:09
      hint: "(Leave this open. It starts by itself.)",
      timerLabel: "Time left until midnight"              // read aloud by screen readers
    },
    dark: {                                               // scene 1: the dark room
      slug: "INT. A DARK ROOM — {time}",
      leadOfficial: "It’s officially your birthday, {name}.",   // first hour of the day
      leadToday: "It’s your birthday, {name}.",                 // later on the birthday
      leadDefault: "Happy birthday, {name}.",                   // any other time
      line: "Every light in here is yours to turn on.",
      cordLabel: "Pull for the lights",
      cordAria: "Pull the cord to turn on the lights",
      cordHint: "(A tap works too.)",
      lightsUp: "(Lights up. It’s all for you.)",
      midnight: "(You came at midnight. Of course you did.)",
      playRecord: "Put the record on"
    },
    record: {                                             // scene 2: the record player
      playing: "(It’s your song today.)",
      blocked: "(No sound? Tap Play music, up top.)",
      missing: "(The record’s quiet tonight. The show goes on.)",
      projectorOn: "Turn on the projector"
    },
    projector: {                                          // scene 3: the photos
      starring: "STARRING",
      portraitAlt: "{name}",
      next: "Next photo",
      back: "Back",
      skip: "Skip to the cake",
      counter: "Photo {n} / {total}",
      photoAlt: "Photo {n} of {total}",
      captionHint: "(add a caption in config.js)",        // only seen with ?preview
      bringCake: "Bring out the cake"
    },
    cake: {                                               // scene 4: candles and the wish
      enter: "(Candles first. Then a wish.)",
      strike: "Strike a match",
      strikeHint: "(Tap it, or swipe the match along the box.)",
      light: "Light the candles",
      lightHint: "(Touch the flame to each wick, or tap Light the candles.)",
      counter: "{n} of {total} lit",
      candleAria: "Light candle {n} of {total}",
      wish: "Make a wish. Take your time.",
      hold: "Hold to blow out the candles",
      holdLonger: "Hold it a little longer.",
      useMic: "or blow into your mic",
      micNote: "(Nothing is recorded.)",
      listening: "Blow now. I’m listening.",
      micFailed: "Couldn’t hear you. Hold the label instead."
    },
    peak: {                                               // scene 5: your name in lights
      title: "Happy birthday,",
      wishMade: "(Wish made at {time}. Don’t tell anyone.)",
      openCard: "Open your card",
      encore: "Light your name again",
      sr: "Happy birthday, {name}. Your name is in lights.",
      srCustom: "Happy birthday, {name}. The sign says {lights}."
    },
    card: {                                               // scene 6: the cue cards
      next: "Next card",
      back: "Back",
      counter: "{n} / {total}",
      cardLabel: "Card {n} of {total}",
      lightsOff: "Turn off the lights",
      readAll: "Read it all at once"
    },
    letter: {                                             // the whole message on one page
      heading: "For {nickname}",
      stamp: "({date} · {time})",
      signoff: "— {from}",
      save: "Save it as a picture",
      saved: "(Saved. Look in your downloads.)",
      savedIos: "(Press and hold the picture to keep it.)",
      close: "Close",
      fileName: "a-letter-for-{name}"
    },
    curtain: {                                            // scene 7: one light stays on
      direction: "(The show’s over. One light stays on for you.)",
      title: "Happy birthday, {name}.",
      playbill: "Opening night · {date} · {time}",
      credit: "Lights, music and words by {from}.",
      replay: "Start from the top",
      relight: "or light the candles again",
      reply: "Write back to {from}",
      replyNoName: "Write back"
    },
    rehearsal: {                                          // notes for YOU, only with ?preview
      heading: "REHEARSAL NOTES",
      start: "(Tap anywhere to start the show.)",
      roll: "(Rehearsal: {scene}. Tap anywhere to roll.)",
      photoFailed: "{file} didn’t load, so it’s skipped.",
      tooManyPhotos: "Only the first 12 photos are shown.",
      portraitFailed: "{file} didn’t load. The Starring slide shows the name only.",
      musicFailed: "{file} didn’t load. The show runs without music.",
      songSync: "Your song isn’t {seconds} seconds long, so the big moment restarts it from the top.",
      signTrimmed: "The sign fits 20 characters, so it shows “{lights}”.",
      signEmoji: "The sign can’t light up emoji (a heart works), so it shows “{lights}”.",
      signSmall: "On phones the sign comes out small. A shorter word, or two words, reads bigger.",
      dateInvalid: "birthdayDate “{value}” isn’t a date like 2026-12-01, so there’s no countdown.",
      cardSplit: "A card had more than 5 lines, so it was split to fit.",
      replyRefused: "replyLink should start with https://, so the Write back button is hidden.",
      missingText: "Some words are missing in config.js: {key}.",
      unknownWord: "{key} has {word}, which the page doesn’t know, so it’s left out. Check the spelling."
    }
  },

  /* ---------- 10. Upgraded Experience Customization ----------------------- */
  // Extra settings for the upgraded index.html celebration experience.
  // All fields above remain fully active and also power stage.html.
  celebration: {
    trackTitle: "Happy Birthday (Special Mix)",
    trackArtist: "Celebration Soundtrack",
    welcome: {
      eyebrow: "A PRIVATE CELEBRATION INVITATION",
      headline: "Something magical is waiting for you, {name}",
      subtitle: "Turn up your volume, take a breath, and step into a birthday world made just for you.",
      button: "Open Your Birthday Surprise"
    },
    hero: {
      badge: "✨ Today Is All About You",
      headlineTop: "Happy",
      headlineBottom: "Birthday!",
      subtitle: "Wishing you a year lit with wonder, quiet joy, laughter that stays, and every dream you dare to chase.",
      primaryCta: "Celebrate With Me",
      secondaryCta: "Play Classic Stage Show",
      countdownLabel: "Celebrating Every Moment",
      countdownUpcoming: "Counting Down to Midnight"
    },
    cake: {
      eyebrow: "01 · THE WISH",
      title: "Close Your Eyes & Make a Wish",
      subtitle: "Tap individual candles or press Make a Wish to blow them out in a shower of sparks and smoke.",
      wishButton: "Make a Wish",
      micButton: "Blow with Mic",
      relightButton: "Relight Candles",
      wishDoneTitle: "Your wish is floating among the stars ✨",
      wishDoneText: "May every gentle hope you just whispered find its way home to you this year."
    },
    wishes: {
      eyebrow: "02 · HEARTFELT WORDS",
      title: "A Letter Written for You",
      subtitle: "Read through the cue cards one by one, or open the full keepsake letter anytime.",
      typingLines: [
        "Today is more than just a date on the calendar...",
        "It's a celebration of the warmth you bring into the world.",
        "Here's to brighter mornings, softer nights, and unforgettable memories."
      ],
      finalWishBadge: "A Special Final Wish",
      finalWishText: "May your spirit stay bright, your laughter stay effortless, and this new chapter surprise you in the most beautiful ways. Happy Birthday, {name}!"
    },
    memories: {
      eyebrow: "03 · GALLERY",
      title: "Captured Moments & Memories",
      subtitle: "Click any photo to view it up close in the gallery lightbox. Add more photos anytime in config.js.",
      showPlaceholders: true,
      placeholderCount: 2,
      placeholderTitle: "Future Memory Slot",
      placeholderHint: "Add your photo in config.js"
    },
    timeline: {
      eyebrow: "04 · TIMELINE",
      title: "Moments Worth Celebrating",
      subtitle: "Customize these milestone cards inside config.js with your own dates, stories, and favorite chapters.",
      entries: [
        {
          tag: "Chapter 01",
          date: "Edit Date",
          title: "The Beginning of a New Story",
          description: "Replace this placeholder with the date or moment your story or friendship first began.",
          icon: "sparkle"
        },
        {
          tag: "Chapter 02",
          date: "Edit Date",
          title: "A Favorite Shared Laugh",
          description: "Add a short note about a favorite hangout, conversation, or unexpected adventure you cherish.",
          icon: "heart"
        },
        {
          tag: "Chapter 03",
          date: "Edit Date",
          title: "A Milestone to Be Proud Of",
          description: "Highlight an achievement, dream chased, or turning point worth applauding together.",
          icon: "star"
        },
        {
          tag: "Chapter 04",
          date: "Today",
          title: "This Birthday Celebration",
          description: "A brand-new chapter begins right now—bright, open, and waiting for unforgettable memories.",
          icon: "crown"
        }
      ]
    },
    surprises: {
      eyebrow: "05 · INTERACTIVE",
      title: "A Little Surprise For You",
      subtitle: "Each card hides a different kind of reveal. Tap them all to uncover every surprise.",
      secretNoteTitle: "Just Between Us",
      secretNote: "You deserve gentle mornings, people who truly listen, rooms that feel safe, and a year overflowing with reasons to smile.",
      envelopeTitle: "Something Beautiful Is Waiting",
      envelopeMessage: "Here is your official birthday reminder: you are deeply appreciated, endlessly capable, and worthy of every wonderful thing coming your way."
    },
    gift: {
      eyebrow: "06 · VIRTUAL GIFT",
      title: "Unwrap Your Birthday Gift",
      subtitle: "Tap the ribboned box below to pop the lid and reveal what's waiting inside.",
      tapHint: "Tap to Open Gift",
      reopenText: "Wrap It Again",
      revealBadge: "Golden Birthday Pass",
      revealTitle: "A Year Full of Wonder & Joy",
      revealMessage: "Redeemable for endless laughter, your favorite treats, spontaneous celebrations, and a thousand bright memories ahead.",
      revealFoot: "Crafted with warmth · Happy Birthday, {name}"
    },
    finale: {
      eyebrow: "GRAND FINALE",
      title: "Happy Birthday, {name}!",
      subtitle: "May the lights stay warm long after the candles fade. Wishing you the brightest, happiest year yet.",
      fireworksButton: "Launch Fireworks",
      replayButton: "Replay Experience",
      stageButton: "Classic Stage Show"
    }
  }
};
