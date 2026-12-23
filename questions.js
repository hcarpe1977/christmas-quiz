/* =====================================================================
   CHRISTMAS QUIZ 2026 - QUESTIONS AND FAMILY SETTINGS
   ---------------------------------------------------------------------
   This is the only file you need to edit.

   - Text goes between "quotes". If your text needs a quote mark, use
     a different one, e.g. 'single' quotes or curly quotes.
   - "answer" is the number of the right option: 1, 2, 3 or 4.
   - Every question can have a "note": it is shown only on the quiz
     master's phone, after the reveal, so use it for fun facts.
   - Pictures live in the "images" folder. Replace a placeholder file
     with your own picture of the same name, or change the file name
     here. JPG, PNG or SVG all work.
   ===================================================================== */

window.QUIZ_SETTINGS = {
  title: "The Family Christmas Quiz 2026",

  /* The players. They join by tapping their own picture, so nobody
     needs to type. Change the names to the real ones, and swap the
     portrait files in the "portraits" folder for the AI Christmas
     portraits when they are ready. */
  family: [
    { name: "Cattie", portrait: "portraits/cattie.jpg" },
    { name: "Saz",    portrait: "portraits/saz.jpg" },
    { name: "Granny", portrait: "portraits/granny.jpg" }
  ],

  /* Anyone else can join as a guest by tapping "Someone else" and
     typing their name. Every guest gets this picture. */
  guestPortrait: "portraits/elf.jpg",

  /* Show the question text on the players' phones as well as the
     answer buttons. Set to false to show only the buttons. */
  showQuestionOnPhones: true,

  /* Points */
  pointsCorrect: 1,        // rounds 1 to 4
  pointsClosest: 2,        // round 5, for the nearest guess
  miracleMultiplier: 2     // Christmas miracle: whoever is behind scores double
};

window.QUIZ_ROUNDS = [

  /* ---------------------------------------------------------------- */
  {
    title: "Finish the carol",
    intro: "I'll start a line from a carol. Pick the words that finish it.",
    questions: [
      { q: "Hark! The herald angels sing, glory to the new-born...",
        options: ["Child", "King", "Lamb", "Day"], answer: 2,
        note: "Charles Wesley wrote the words in 1739." },
      { q: "Good King Wenceslas looked out, on the feast of...",
        options: ["Saint Nicholas", "Christmas Day", "Stephen", "the Epiphany"], answer: 3,
        note: "The Feast of Stephen is Boxing Day, 26 December." },
      { q: "Silent night, holy night, all is calm, all is...",
        options: ["bright", "white", "still", "light"], answer: 1,
        note: "First sung in Austria on Christmas Eve 1818." },
      { q: "O little town of Bethlehem, how still we see thee...",
        options: ["sleep", "rest", "glow", "lie"], answer: 4 },
      { q: "Deck the halls with boughs of holly, 'tis the season to be...",
        options: ["merry", "jolly", "happy", "jingly"], answer: 2 },
      { q: "The holly and the ivy, when they are both full grown, of all the trees that are in the wood, the holly bears the...",
        options: ["crown", "berries", "thorns", "most"], answer: 1 }
    ]
  },

  /* ---------------------------------------------------------------- */
  {
    title: "Christmas at the movies",
    intro: "Pictures, famous moments and film trivia.",
    questions: [
      { q: "Which film is this still from?",
        image: "images/film1.jpg",
        options: ["Miracle on 34th Street", "It's a Wonderful Life", "Holiday Inn", "Christmas in Connecticut"], answer: 2,
        note: "It's a Wonderful Life, 1946." },
      { q: "In which film does a boy left behind on a family holiday fool burglars with booby traps all over the house?",
        options: ["Home Alone", "Jingle All the Way", "The Santa Clause", "Elf"], answer: 1,
        note: "Home Alone, 1990. Macaulay Culkin was ten." },
      { q: "Who sang Walking in the Air in the original film of The Snowman?",
        image: "images/film2.jpg",
        options: ["Aled Jones", "Peter Auty", "Paul Miles-Kingston", "Ernest Lough"], answer: 2,
        note: "Peter Auty, a St Paul's Cathedral choirboy, sang it in the 1982 film. Aled Jones had the hit single in 1985." },
      { q: "In Love Actually, what part does Emma Thompson's daughter play in the school nativity?",
        options: ["An octopus", "A whale", "A lobster", "A starfish"], answer: 3,
        note: "She is the first lobster. There were apparently several lobsters at the birth of Jesus." },
      { q: "In which film did Bing Crosby first sing White Christmas?",
        options: ["White Christmas", "Holiday Inn", "Going My Way", "The Bells of St Mary's"], answer: 2,
        note: "Holiday Inn, 1942. The film White Christmas came twelve years later, in 1954." },
      { q: "Which film is this still from?",
        image: "images/film3.jpg",
        options: ["Scrooge", "Scrooged", "A Christmas Carol", "The Muppet Christmas Carol"], answer: 4,
        note: "The Muppet Christmas Carol, 1992." }
    ]
  },

  /* ---------------------------------------------------------------- */
  {
    title: "Christmas around the world",
    intro: "How do other countries celebrate?",
    questions: [
      { q: "In which country is it traditional to hide the brooms on Christmas Eve, to stop witches stealing them?",
        options: ["Finland", "Iceland", "Norway", "Poland"], answer: 3,
        note: "Norway. Witches and evil spirits were said to come out on Christmas Eve." },
      { q: "Every year Norway sends the Christmas tree for Trafalgar Square, to say thank you for Britain's help in which war?",
        options: ["the First World War", "the Second World War", "the Crimean War", "the Napoleonic Wars"], answer: 2,
        note: "Norway has sent a tree every year since 1947." },
      { q: "In Japan, a popular Christmas dinner is a bucket from which fast-food chain?",
        options: ["McDonald's", "Pizza Hut", "Burger King", "KFC"], answer: 4,
        note: "It began with an advert campaign in 1974. Families book weeks ahead." },
      { q: "In which country's capital do people traditionally roller skate to early morning Christmas Mass?",
        options: ["Brazil", "Venezuela", "Mexico", "the Philippines"], answer: 2,
        note: "Caracas, in Venezuela. Some roads are closed to cars so the skaters can get there safely." },
      { q: "How many Yule Lads visit Icelandic children before Christmas?",
        options: ["7", "9", "12", "13"], answer: 4,
        note: "Thirteen, one a night for the last 13 nights before Christmas. Good children get a sweet in their shoe, naughty ones a potato." },
      { q: "In Italy, a kind old witch brings presents on 6 January. What is her name?",
        options: ["Santa Lucia", "La Befana", "Krampus", "Babushka"], answer: 2 }
    ]
  },

  /* ---------------------------------------------------------------- */
  /* WHO SAID IT? Granny's children answered six questions. For each
     one, "said" is the answer, "by" is who said it, and "options" are
     the four names shown on the buttons. "by" must be one of the four,
     spelled the same way. */
  {
    title: "Who said it?",
    intro: "We asked Granny's children some questions. Which of them gave this answer?",
    whoSaidIt: true,
    questions: [
      { q: "Favourite Christmas film:",
        said: "Home Alone, mainly as I can't think of any other Christmas ones",
        by: "Simon", options: ["Charlotte", "Simon", "Ben", "Rob"] },
      { q: "Worst present ever received:",
        said: "An ironing board",
        by: "Ben", options: ["James", "Rob", "Simon", "Ben"] },
      { q: "Earliest Christmas memory:",
        said: "Church with Grandpa and the 'headless' vicar",
        by: "Charlotte", options: ["Charlotte", "James", "Rob", "Simon"] },
      { q: "Best thing on the Christmas dinner plate:",
        said: "Turkey dark meat, although chipolatas, sprouts, roast potatoes, roast parsnips, cauliflower in white sauce, sautéed carrots and even the white meat take some beating",
        by: "Simon", options: ["Ben", "Charlotte", "Simon", "James"] },
      { q: "Best present ever received:",
        said: "A camera",
        by: "James", options: ["Rob", "James", "Charlotte", "Ben"] },
      { q: "The Christmas tradition I'd never give up:",
        said: "Having to go on a diet, having eaten and, in the older days, drunk too much",
        by: "Rob", options: ["Simon", "Ben", "James", "Rob"] }
    ]
  },

  /* ---------------------------------------------------------------- */
  /* CLOSEST GUESS. "value" is the true answer. Players pick one of the
     four numbers, and whoever picked the number nearest the true
     answer wins the points. Ties all score. */
  {
    title: "Closest guess wins",
    intro: "Pick the number you think is nearest. Closest wins 2 points.",
    closest: true,
    questions: [
      { q: "In what year did the first Christmas card go on sale in Britain?",
        options: [1790, 1850, 1890, 1920], value: 1843,
        note: "1843. Sir Henry Cole had 1,000 printed." },
      { q: "In the song The Twelve Days of Christmas, how many gifts does 'my true love' give altogether?",
        options: [78, 150, 250, 400], value: 364,
        note: "364, one for nearly every day of the year." },
      { q: "In what year did Bing Crosby record White Christmas?",
        options: [1932, 1945, 1955, 1965], value: 1942,
        note: "1942. It is the best-selling single of all time." },
      { q: "In what year was the Queen's Christmas message first shown on television?",
        options: [1947, 1962, 1970, 1980], value: 1957 ,
        note: "1957. Before that it was on the radio only." },
      { q: "How old was Macaulay Culkin when Home Alone came out?",
        options: [7, 9, 13, 15], value: 10,
        note: "He was ten." },
      { q: "How many minutes long is the animated film The Snowman?",
        options: [12, 20, 40, 60], value: 26,
        note: "About 26 minutes." }
    ]
  }
];

/* The optional "Christmas miracle" question. The quiz master can play
   it after round 5. Everybody answers, and whoever is behind scores
   double. */
window.QUIZ_MIRACLE = {
  q: "In The Twelve Days of Christmas, what did my true love send on the eighth day?",
  options: ["Eight ladies dancing", "Eight maids a-milking", "Eight lords a-leaping", "Eight swans a-swimming"], answer: 2
};
