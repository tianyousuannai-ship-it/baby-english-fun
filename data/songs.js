// 原创韵律儿歌：Teddy 按节奏念，句子之间拍手。tune 是开头小前奏的音阶序号（0 = do）。
export const songs = [
  {
    key: "hello", emoji: "👋", color: "#ff8a65", titleEn: "Hello, Friend", titleZh: "你好朋友",
    tune: [0, 2, 4, 2, 0, 4, 7],
    lines: [
      ["Hello, hello, one two three!", "你好你好，一二三！", "👋"],
      ["Wave your hand and look at me!", "挥挥小手看着我！", "🙋"],
      ["Hello, hello, clap with me!", "你好你好，一起拍手！", "👏"],
      ["We are happy as can be!", "我们真呀真开心！", "😄"],
    ],
  },
  {
    key: "numbers", emoji: "🔢", color: "#8a7bd8", titleEn: "Count the Ducks", titleZh: "数小鸭",
    tune: [0, 1, 2, 3, 4, 4, 4],
    lines: [
      ["One, two, ducks in the blue.", "一、二，小鸭在水里。", "🦆"],
      ["Three, four, here come more.", "三、四，又来了几只。", "🐥"],
      ["Five, six, they play with sticks.", "五、六，玩着小树枝。", "🪵"],
      ["Seven, eight, please don't be late!", "七、八，不要迟到呀！", "⏰"],
      ["Nine, ten, let's count again!", "九、十，再数一遍吧！", "🔟"],
    ],
  },
  {
    key: "colors", emoji: "🌈", color: "#66a6ff", titleEn: "Colors, Colors", titleZh: "颜色歌",
    tune: [4, 2, 0, 2, 4, 4, 4],
    lines: [
      ["Red, red, the apple is red.", "红红的苹果。", "🍎"],
      ["Yellow, yellow, the duckling said.", "小鸭说，黄色黄色。", "🐥"],
      ["Green, green, the frog can hop.", "绿绿的青蛙跳跳跳。", "🐸"],
      ["Blue, blue, the raindrops drop.", "蓝蓝的雨滴滴答答。", "💧"],
      ["Colors here and colors there,", "这里那里都有颜色，", "🎨"],
      ["Colors, colors everywhere!", "到处都是颜色！", "🌈"],
    ],
  },
  {
    key: "body", emoji: "👃", color: "#4db6ac", titleEn: "Touch Your Nose", titleZh: "摸摸小鼻子",
    tune: [0, 0, 4, 4, 5, 5, 4],
    lines: [
      ["Touch your nose, touch your toes.", "摸摸鼻子，摸摸脚趾。", "👃"],
      ["Clap your hands and strike a pose!", "拍拍手，摆个姿势！", "👏"],
      ["Blink your eyes, one, two, three.", "眨眨眼睛，一二三。", "👀"],
      ["Shake your head and hug with me!", "摇摇头，抱一抱！", "🤗"],
    ],
  },
  {
    key: "animals", emoji: "🐶", color: "#57bf7d", titleEn: "What Do You Say?", titleZh: "小动物怎么叫",
    tune: [4, 4, 5, 5, 4, 2, 0],
    lines: [
      ["Little dog, what do you say?", "小狗小狗怎么叫？", "🐶"],
      ["Woof, woof, woof! Come and play!", "汪汪汪！来玩吧！", "🎾"],
      ["Little cat, what do you say?", "小猫小猫怎么叫？", "🐱"],
      ["Meow, meow, meow! Have a good day!", "喵喵喵！祝你开心！", "🌞"],
      ["Little cow, what do you say?", "小牛小牛怎么叫？", "🐮"],
      ["Moo, moo, moo! I eat some hay!", "哞哞哞！我吃干草！", "🌾"],
    ],
  },
  {
    key: "tidy", emoji: "🧸", color: "#ffb84d", titleEn: "Tidy Up Time", titleZh: "收玩具啦",
    tune: [7, 5, 4, 2, 4, 2, 0],
    lines: [
      ["Pick up the blocks, one by one.", "一块一块收积木。", "🧱"],
      ["Tidy up can be so fun!", "收拾也能很好玩！", "🎉"],
      ["Put the teddy in the box.", "把小熊放进箱子里。", "🧸"],
      ["Put away your shoes and socks.", "鞋子袜子也放好。", "🧦"],
      ["All is clean, and we are done!", "干干净净，收好啦！", "✨"],
    ],
  },
  {
    key: "brush", emoji: "🪥", color: "#56b9c8", titleEn: "Brush, Brush, Brush", titleZh: "刷牙歌",
    tune: [2, 2, 2, 4, 4, 2, 0],
    lines: [
      ["Brush, brush, brush, up and down.", "刷刷刷，上上下下。", "🪥"],
      ["Brush, brush, brush, round and round.", "刷刷刷，转圈圈。", "🌀"],
      ["Every morning, every night,", "每天早上和晚上，", "🌞"],
      ["Brush my teeth and keep them white!", "把牙齿刷得白白的！", "🦷"],
    ],
  },
  {
    key: "night", emoji: "🌙", color: "#6c63c7", titleEn: "Sleepy Moon", titleZh: "睡前晚安歌",
    tune: [4, 2, 0, 2, 0, 0, 0],
    lines: [
      ["The moon is up, the stars are bright.", "月亮升起，星星闪亮。", "🌙"],
      ["Close your eyes and say good night.", "闭上眼睛说晚安。", "😴"],
      ["Good night, bear, and good night, bee.", "晚安小熊，晚安蜜蜂。", "🐻"],
      ["Good night, you, and good night, me.", "晚安你，也晚安我。", "💤"],
    ],
  },
].map((song) => ({ ...song, lines: song.lines.map(([en, zh, emoji]) => ({ en, zh, emoji })) }));
