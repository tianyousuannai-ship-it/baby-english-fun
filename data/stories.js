import { fixedIconFor } from "./icon-fixes.js?v=20261221-4";

const table = fixedIconFor("table", "home");

// 原创小故事：每页一句，重复同一个句型。每页格式：[英文, 中文, 画面上的图]
export const stories = [
  {
    key: "i-see", emoji: "👀", color: "#57bf7d", titleEn: "I See a Dog", titleZh: "我看见了谁",
    pages: [
      ["I see a dog.", "我看见一只小狗。", ["🌳", "🐶"]],
      ["I see a cat.", "我看见一只小猫。", ["🏡", "🐱"]],
      ["I see a rabbit.", "我看见一只兔子。", ["🌷", "🐰"]],
      ["I see a duck.", "我看见一只鸭子。", ["🌊", "🦆"]],
      ["I see a bear.", "我看见一只熊。", ["🌲", "🐻"]],
      ["The bear sees me!", "小熊也看见我啦！", ["🐻", "👋", "🧒"]],
    ],
  },
  {
    key: "where-teddy", emoji: "🧸", color: "#ffb84d", titleEn: "Where Is Teddy?", titleZh: "Teddy 在哪里",
    pages: [
      ["Where is Teddy?", "Teddy 在哪里？", ["🧒", "❓"]],
      ["Is he in the box? No!", "在盒子里吗？不在！", ["📦", "🐱"]],
      ["Is he under the table? No!", "在桌子下面吗？不在！", [table, "🐶"]],
      ["Is he behind the tree? No!", "在大树后面吗？不在！", ["🌳", "🐿️"]],
      ["Is he in the bed? Yes!", "在床上吗？在！", ["🛏️", "🧸"]],
      ["Good night, Teddy!", "晚安，Teddy！", ["🌙", "🧸", "💤"]],
    ],
  },
  {
    key: "hungry-bear", emoji: "🐻", color: "#b98a5e", titleEn: "The Hungry Bear", titleZh: "肚子饿的小熊",
    pages: [
      ["The bear is hungry.", "小熊肚子饿了。", ["🐻", "💭"]],
      ["He eats an apple.", "他吃了一个苹果。", ["🐻", "🍎"]],
      ["He eats a banana.", "他吃了一根香蕉。", ["🐻", "🍌"]],
      ["He eats a fish.", "他吃了一条鱼。", ["🐻", "🐟"]],
      ["He eats a big cake!", "他吃了一个大蛋糕！", ["🐻", "🎂"]],
      ["Now the bear is full.", "现在小熊吃饱啦。", ["🐻", "😋"]],
    ],
  },
  {
    key: "good-morning", emoji: "🌞", color: "#f4a261", titleEn: "Good Morning, Sun", titleZh: "早上好，太阳",
    pages: [
      ["Good morning, sun!", "早上好，太阳！", ["🌞"]],
      ["Good morning, tree!", "早上好，大树！", ["🌞", "🌳"]],
      ["Good morning, bird!", "早上好，小鸟！", ["🌳", "🐦"]],
      ["Good morning, flower!", "早上好，小花！", ["🌸", "🐝"]],
      ["Good morning, Mom!", "早上好，妈妈！", ["👩", "🤗"]],
      ["Good morning, me!", "早上好，我自己！", ["🧒", "✨"]],
    ],
  },
  {
    key: "big-small", emoji: "🐘", color: "#66a6ff", titleEn: "Big and Small", titleZh: "大和小",
    pages: [
      ["The elephant is big.", "大象很大。", ["🐘"]],
      ["The ant is small.", "蚂蚁很小。", ["🐜"]],
      ["The whale is big.", "鲸鱼很大。", ["🐋"]],
      ["The fish is small.", "小鱼很小。", ["🐟"]],
      ["Dad is big.", "爸爸很大。", ["👨"]],
      ["I am small, but I am strong!", "我小小的，但我很有力气！", ["🧒", "💪"]],
    ],
  },
  {
    key: "rainy-day", emoji: "☔", color: "#5bb5d9", titleEn: "A Rainy Day", titleZh: "下雨天",
    pages: [
      ["It is rainy.", "下雨啦。", ["🌧️", "🏡"]],
      ["I put on my coat.", "我穿上外套。", ["🧥", "🧒"]],
      ["I put on my boots.", "我穿上靴子。", ["👢", "🧒"]],
      ["I take my umbrella.", "我拿上雨伞。", ["☂️", "🧒"]],
      ["Splash! Splash! Splash!", "啪嗒！啪嗒！啪嗒！", ["💦", "👢", "💦"]],
      ["Look! A rainbow!", "看！彩虹！", ["🌈", "🧒"]],
    ],
  },
  {
    key: "go-go-go", emoji: "🚌", color: "#5c9ded", titleEn: "Go, Go, Go!", titleZh: "出发啦",
    pages: [
      ["The car can go.", "小汽车出发。", ["🛣️", "🚗"]],
      ["The bus can go.", "公交车出发。", ["🛣️", "🚌"]],
      ["The train can go.", "火车出发。", ["🌄", "🚆"]],
      ["The boat can go.", "小船出发。", ["🌊", "⛵"]],
      ["The rocket can go!", "火箭出发！", ["🌙", "🚀"]],
      ["I can go, too!", "我也出发啦！", ["🧒", "🚲"]],
    ],
  },
  {
    key: "i-can", emoji: "🐸", color: "#4caf7a", titleEn: "I Can Jump", titleZh: "我会跳",
    pages: [
      ["The frog can jump.", "青蛙会跳。", ["🐸", "🌿"]],
      ["The bird can fly.", "小鸟会飞。", ["☁️", "🐦"]],
      ["The fish can swim.", "小鱼会游泳。", ["🌊", "🐠"]],
      ["The monkey can climb.", "猴子会爬树。", ["🌴", "🐒"]],
      ["The horse can run.", "小马会跑。", ["🌾", "🐎"]],
      ["And I can dance!", "我会跳舞！", ["🎵", "💃"]],
    ],
  },
].map((story) => ({ ...story, pages: story.pages.map(([en, zh, art]) => ({ en, zh, art })) }));
