// 给每个单词配一句语法正确的短句。先查单独写好的句子，再按分类套句型。

const setOf = (text) => new Set(text.split(",").map((item) => item.trim()));

const uncountable = setOf(`hay, coral, corn, broccoli, cauliflower, lettuce, cabbage, spinach, celery, candy, chocolate,
  ice cream, pudding, jelly, popcorn, water, milk, juice, tea, coffee, cocoa, lemonade, soup, soda, hot chocolate, paper,
  glue, grass, sand, drizzle, thunder, music, rhythm, rice, bread, beef, tofu, porridge, breakfast, lunch, dinner,
  toothpaste, shampoo, soap, plankton, krill, seaweed, bamboo, lavender, wheat, grain, bacon, cheese, butter, jam, honey,
  cereal, yogurt, ketchup, mustard, salt, sugar, flour, garlic, ginger, cinnamon, sauce, oatmeal, sesame, laundry, mail,
  sunscreen, lotion, perfume, floss, medicine, skin, homework, science, art, paint, chalk, recess, luggage, traffic, gas,
  clay, air, lightning, ice, fire, smoke, ash, soil, mud, frost, dew, downtown, hand sanitizer, chicken`);
const plural = setOf(`eyes, ears, teeth, pants, shorts, pajamas, boots, scissors, blocks, noodles, sandals, slippers,
  sneakers, jeans, leggings, rain boots, overalls, mittens, gills`);
const unique = setOf("sun, moon, earth, sky, coast");

const special = {
  family: { baby: "This is a baby.", child: "This is a child." },
  farm: { chicken: "This is a chicken." },
  space: { saturn: "This is Saturn." },
  weather: { rainbow: "This is a rainbow.", drizzle: "This is drizzle.", thunder: "This is thunder." },
  actions: {
    open: "Open the door.", close: "Close the door.", push: "Push the door.", pull: "Pull the door.",
    point: "Point to the ball.", wash: "Wash your hands.", catch: "Catch the ball.", throw: "Throw the ball.",
    drink: "I drink water.", eat: "I eat an apple.",
  },
  opposites: {
    up: "Look up.", down: "Look down.", in: "Come in.", out: "Go out.", happy: "I am happy.", sad: "I am sad.",
    open: "Open the door.", close: "Close the door.", day: "It is day.", night: "It is night.",
  },
  music: { loud: "It is loud.", quiet: "It is quiet.", dance: "I can dance." },
  "kitchen-extra": {
    taste: "Taste the soup.", smell: "Smell the flower.", bake: "Bake a cake.", boil: "Boil the water.",
    cut: "Cut the paper.", mix: "Mix it up.", pour: "Pour the milk.", peel: "Peel the banana.",
    slice: "Slice the bread.", chop: "Chop the carrot.", stir: "Stir the soup.", fry: "Fry the egg.",
    steam: "Steam the fish.", roast: "Roast the chicken.", serve: "Serve the food.", delicious: "It is delicious.",
    sour: "It is sour.", salty: "It is salty.", bitter: "It is bitter.", spicy: "It is spicy.",
  },
  "movement-more": {
    kick: "Kick the ball.", hit: "Hit the ball.", roll: "Roll the ball.", lift: "Lift the box.", drop: "Drop the ball.",
    hold: "Hold my hand.", give: "Give me the ball.", take: "Take the ball.", bring: "Bring me the book.",
    find: "Find the ball.", show: "Show me the ball.", tell: "Tell me a story.", ask: "Ask a question.",
    listen: "Listen to me.", watch: "Watch me.", look: "Look at me.", touch: "Touch your nose.", hug: "Hug me.",
    bend: "Bend your knees.",
  },
  describing: {
    tall: "The tree is tall.", young: "The baby is young.", kind: "You are kind.", nice: "You are nice.",
    strong: "I am strong.", weak: "I am weak.", first: "I am first.", last: "I am last.", ready: "I am ready.",
    same: "They are the same.", different: "They are different.", full: "The cup is full.", empty: "The cup is empty.",
  },
  "travel-more": {
    travel: "I like to travel.", stop: "Stop the car.", turn: "Turn left.", ride: "Ride a bike.", drive: "Drive the car.",
    fly: "Birds can fly.", land: "The plane will land.", takeoff: "It is time for takeoff.", parking: "Parking is here.",
    direction: "This is the right direction.",
  },
  sports: {
    soccer: "I play soccer.", basketball: "I play basketball.", baseball: "I play baseball.",
    volleyball: "I play volleyball.", swimming: "I like swimming.", skating: "I like skating.", skiing: "I like skiing.",
    running: "I like running.", jumping: "I like jumping.", exercise: "I like exercise.", training: "I like training.",
  },
  "time-more": {
    today: "Today is a good day.", tomorrow: "See you tomorrow.", yesterday: "Yesterday was fun.", noon: "It is noon.",
    afternoon: "Good afternoon.", evening: "Good evening.", midnight: "It is midnight.", weekend: "It is the weekend.",
    holiday: "It is a holiday.", birthday: "Happy birthday!", minute: "Wait a minute.", hour: "Wait an hour.",
    week: "See you next week.", month: "See you next month.", year: "Happy New Year!", early: "It is early.",
    late: "It is late.", now: "Let's go now.", soon: "See you soon.", again: "Say it again.",
    sometimes: "Sometimes I sing.", before: "Wash your hands before lunch.", after: "Let's play after lunch.",
    together: "Let's play together.", always: "I always love you.",
  },
  "polite-social": {
    please: "Yes, please.", sorry: "I am sorry.", "excuse me": "Excuse me, please.", welcome: "You are welcome.",
    yes: "Yes, I can.", no: "No, thank you.", okay: "It is okay.", goodbye: "Goodbye, Teddy!", share: "Let's share.",
    everyone: "Hello, everyone!", someone: "Someone is here.", mine: "It is mine.", yours: "It is yours.",
    here: "I am here.", there: "It is over there.", why: "Why is it red?", because: "I smile because I am happy.",
    maybe: "Maybe it is a cat.", really: "I really like it.", hello: "Hello, Teddy!", bye: "Bye, Teddy!",
    own: "This is my own toy.", other: "Use the other hand.", both: "I like both.", another: "I want another one.",
  },
  communication: {
    voice: "This is my voice.", say: "Say hello.", hear: "I can hear you.", spell: "Spell your name.",
    know: "I know.", explain: "Please explain it.", understand: "I understand.", remember: "I remember you.",
    repeat: "Please repeat it.", choose: "Choose one.", match: "Match the cards.", cheer: "Let's cheer!",
    guess: "Guess what it is.", try: "Try again.", lose: "It is okay to lose.", join: "Join us!", plan: "We have a plan.",
    think: "I think so.", practice: "Let's practice.",
  },
};

const itIs = (en) => `It is ${en}.`;
const iCan = (en) => `I can ${en}.`;

const patterns = {
  colors: itIs,
  weather: itIs,
  opposites: itIs,
  describing: itIs,
  feelings: (en) => `I am ${en}.`,
  actions: iCan,
  "movement-more": iCan,
  communication: iCan,
  numbers: (en) => `This is number ${en}.`,
  letters: (en) => `This is the letter ${en}.`,
  days: (en) => `Today is ${en}.`,
  body: (en) => `${plural.has(en) ? "These are" : "This is"} my ${en}.`,
  family: (en) => `This is my ${en}.`,
};

function nounSentence(en) {
  const key = en.toLowerCase();
  if (plural.has(key)) return `These are ${en}.`;
  if (uncountable.has(key)) return `This is ${en}.`;
  if (unique.has(key)) return `This is the ${en}.`;
  // uniform 读作 /juː/，用 a；其余元音字母开头用 an。
  const article = /^[aeiou]/i.test(en) && !/^uni/i.test(en) ? "an" : "a";
  return `This is ${article} ${en}.`;
}

export function sentenceFor(word) {
  const own = special[word.categoryKey]?.[word.en.toLowerCase()];
  if (own) return own;
  const pattern = patterns[word.categoryKey];
  return pattern ? pattern(word.en) : nounSentence(word.en);
}

export const isPlural = (en) => plural.has(en.toLowerCase());
