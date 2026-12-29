import { buildWordBank, baseCategories } from "./data/vocabulary.js?v=20261221-4";
import { sentenceFor } from "./data/sentences.js?v=20261221-2";
import { phraseGroups } from "./data/phrases.js?v=20261221-2";
import { dailyPlan, storyWorlds, lookAlikes } from "./data/plan.js?v=20261221-4";
import { songs } from "./data/songs.js?v=20261221-2";
import { stories } from "./data/stories.js?v=20261221-4";
import { learnedFromPlan, pickReview, updateLearned } from "./review.js?v=20261221-2";
import {
  listVoices, onVoicesChanged, pickVoice, setSoundEnabled, setVoiceStyle, sounds, speak, stopSpeaking,
} from "./audio.js?v=20261221-3";

let deferredInstallPrompt = null;

const CUSTOM_WORDS_KEY = "baby-english-custom-words-v1";
const PROGRESS_KEY = "baby-english-companion-progress-v1";
const SETTINGS_KEY = "baby-english-settings-v1";
const app = document.querySelector("#app");
const toast = document.createElement("div");
toast.className = "toast";
document.body.appendChild(toast);

// 孩子首页默认只显示这些分类，其余由家长在家长区开启。
const defaultCategories = [
  "animals", "fruits", "vegetables", "snacks", "drinks", "body",
  "family", "clothes", "colors", "numbers", "toys", "vehicles",
];

const rateOptions = [[0.65, "很慢"], [0.82, "慢一点"], [1, "正常"]];
const pitchOptions = [[0.9, "低一点"], [1, "原声"], [1.1, "明亮"], [1.35, "可爱"]];

const steps = [
  { key: "hello", label: "Hello", short: "问候" },
  { key: "word-0", label: "1", short: "新词" },
  { key: "word-1", label: "2", short: "新词" },
  { key: "word-2", label: "3", short: "新词" },
  { key: "game", label: "Game", short: "游戏" },
  { key: "speak", label: "Say", short: "跟读" },
  { key: "reward", label: "Star", short: "奖励" },
  { key: "report", label: "Bye", short: "报告" },
];

const praiseLines = ["Good job!", "Excellent!", "Great!", "You did it!", "Wow! High five!"];
const stickerCatalog = [
  { id: "apple-badge", emoji: "🍎", name: "Apple Badge", zh: "苹果贴纸" },
  { id: "star-badge", emoji: "🌟", name: "Star Badge", zh: "星星贴纸" },
  { id: "teddy-badge", emoji: "🧸", name: "Teddy Badge", zh: "小熊贴纸" },
  { id: "rainbow-badge", emoji: "🌈", name: "Rainbow Badge", zh: "彩虹贴纸" },
  { id: "car-badge", emoji: "🚗", name: "Car Badge", zh: "小车贴纸" },
  { id: "puppy-badge", emoji: "🐶", name: "Puppy Badge", zh: "小狗贴纸" },
  { id: "balloon-badge", emoji: "🎈", name: "Balloon Badge", zh: "气球贴纸" },
  { id: "berry-badge", emoji: "🍓", name: "Berry Badge", zh: "草莓贴纸" },
  { id: "dino-badge", emoji: "🦕", name: "Dino Badge", zh: "恐龙贴纸" },
  { id: "fox-badge", emoji: "🦊", name: "Fox Badge", zh: "狐狸贴纸" },
];

const friendCatalog = [
  { id: "teddy", emoji: "🧸", name: "Teddy", zh: "小熊 Teddy", needDays: 0 },
  { id: "puppy", emoji: "🐶", name: "Buddy", zh: "小狗 Buddy", needDays: 2 },
  { id: "fox", emoji: "🦊", name: "Fifi", zh: "小狐狸 Fifi", needDays: 4 },
  { id: "dino", emoji: "🦕", name: "Dino", zh: "小恐龙 Dino", needDays: 7 },
];

const state = {
  screen: "home",
  selectedCategoryKey: "fruits",
  selectedWordId: "",
  selectedPhraseGroupKey: "greetings",
  stepIndex: 0,
  gameTargetIndex: 0,
  storyCollected: [],
  gameOptions: null,
  gameTried: [],
  gameResults: {},
  maxStepIndex: 0,
  songKey: songs[0].key,
  songLine: -1,
  songPlaying: false,
  storyKey: stories[0].key,
  storyPage: 0,
  feedback: "",
  feedbackTone: "",
  parentOpen: false,
  sessionReport: null,
  customWords: loadCustomWords(),
  progress: loadProgress(),
  settings: loadSettings(),
  newWord: {
    categoryKey: baseCategories[0]?.key || "animals",
    en: "",
    emoji: "✨",
    color: "#ff7b54",
  },
};

let wordBank = buildWordBank(baseCategories, state.customWords);

function loadCustomWords() {
  try {
    const raw = localStorage.getItem(CUSTOM_WORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomWords() {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(state.customWords));
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw);
    const day = Number(parsed.day) || 1;
    return {
      stars: Number(parsed.stars) || 0,
      day,
      streak: Number(parsed.streak) || 0,
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      lastCompleted: parsed.lastCompleted || "",
      learned: parsed.learned && typeof parsed.learned === "object" ? parsed.learned : learnedFromPlan(dailyPlan, day),
      todayReview: Array.isArray(parsed.todayReview) ? parsed.todayReview : [],
    };
  } catch {
    return { stars: 0, day: 1, streak: 0, stickers: [], reports: [], lastCompleted: "", learned: {}, todayReview: [] };
  }
}

function loadSettings() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  } catch {
    // 设置损坏时用默认值
  }
  const known = new Set(baseCategories.map((category) => category.key));
  const categories = Array.isArray(saved.categories) ? saved.categories.filter((key) => known.has(key)) : [];
  return {
    categories: categories.length ? categories : [...defaultCategories],
    level: ["auto", "easy", "hard"].includes(saved.level) ? saved.level : "auto",
    sound: saved.sound !== false,
    voice: typeof saved.voice === "string" ? saved.voice : "",
    rate: rateOptions.some(([value]) => value === saved.rate) ? saved.rate : 0.82,
    pitch: pitchOptions.some(([value]) => value === saved.pitch) ? saved.pitch : 1.1,
  };
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
}

function saveProgress() {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress));
}

function refreshWordBank() {
  wordBank = buildWordBank(baseCategories, state.customWords);
}

// 用本地日期，不能用 toISOString：那是 UTC，国内早上 8 点前会算成前一天。
function dateKey(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function todayKey() {
  return dateKey(new Date());
}

function yesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return dateKey(date);
}

function completedToday() {
  return state.progress.lastCompleted === todayKey();
}

// 今天已经完成时，再玩一次仍是今天的内容，不提前进入明天。
function activeDay() {
  return completedToday() ? Math.max(1, state.progress.day - 1) : state.progress.day;
}

// 中间断过一天，连续天数就归零。
function currentStreak() {
  return completedToday() || state.progress.lastCompleted === yesterdayKey() ? state.progress.streak : 0;
}

function planForDay(day = activeDay()) {
  return dailyPlan[(day - 1) % dailyPlan.length];
}

function findWord(en) {
  return wordBank.find((word) => word.en.toLowerCase() === en.toLowerCase());
}

function getPlanWords(day = activeDay()) {
  return planForDay(day).words.map(findWord).filter(Boolean);
}

function getStoryWorld(day = activeDay()) {
  return storyWorlds.find((world) => world.id === planForDay(day).world) || storyWorlds[0];
}

// 今天要复习的旧词；完成后固定下来，重玩时不变。
function getReviewWords() {
  const names = completedToday()
    ? state.progress.todayReview
    : pickReview(state.progress.learned, activeDay(), planForDay().words);
  return names.map(findWord).filter(Boolean);
}

function getGameTargets() {
  return [...getPlanWords(), ...getReviewWords()];
}

// 复习词沿用它自己的场景，句子才说得通。
function worldOf(word) {
  const entry = dailyPlan.find((item) => item.words.includes(word.en.toLowerCase()));
  return storyWorlds.find((world) => world.id === entry?.world) || getStoryWorld();
}

function getStickerReward(day = activeDay()) {
  return stickerCatalog[(day - 1) % stickerCatalog.length];
}

function normalizeSticker(raw) {
  if (!raw) return null;
  if (typeof raw === "object" && raw.id) return raw;
  return (
    stickerCatalog.find((item) => item.id === raw || item.emoji === raw) || {
      id: `custom-${raw}`,
      emoji: raw,
      name: "Sticker",
      zh: "贴纸",
    }
  );
}

function unlockedFriends() {
  const completedDays = Math.max(0, state.progress.day - 1);
  return friendCatalog.filter((friend) => completedDays >= friend.needDays);
}

function nextFriendToUnlock() {
  const completedDays = Math.max(0, state.progress.day - 1);
  return friendCatalog.find((friend) => completedDays < friend.needDays) || null;
}

function getCurrentWord() {
  const words = getPlanWords();
  const step = steps[state.stepIndex]?.key || "hello";
  if (!step.startsWith("word-")) return words[0];
  const index = Number(step.split("-")[1]);
  return words[index] || words[0];
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => toast.classList.remove("show"), 1700);
}

async function installApp() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    render();
    return;
  }

  const isAppleDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  showToast(isAppleDevice ? "点浏览器分享，再选择添加到主屏幕" : "请打开浏览器菜单，选择添加到主屏幕");
}

function speakTeddy(text, onDone) {
  speak(text, onDone);
}

function categoryByKey(key) {
  return baseCategories.find((item) => item.key === key);
}

let lastView = "";
let categoryScroll = 0;

function render() {
  const words = getPlanWords();
  const step = steps[state.stepIndex] || steps[0];
  const drawerScroll = app.querySelector(".parent-drawer")?.scrollTop || 0;
  const isHome = state.screen === "home";

  app.innerHTML = `
    <div class="app-shell companion-shell ${state.screen === "lesson" ? "in-lesson" : ""}">
      ${isHome || state.screen === "garden" ? renderTopBar() : ""}
      ${renderScreen(step, words)}
      ${state.parentOpen ? renderParentDrawer(words) : ""}
      ${isHome ? '<footer class="footer-note">亲子英语陪伴工具 · 每天 10 到 15 分钟 · 适合手机、平板和电脑</footer>' : ""}
    </div>
  `;
  document.body.classList.toggle("drawer-open", state.parentOpen);
  const drawer = app.querySelector(".parent-drawer");
  if (drawer) drawer.scrollTop = drawerScroll;

  bindEvents();

  // 换页面时回到顶部；从单词卡返回时回到原来的位置。
  const view = [state.screen, state.stepIndex, state.storyPage, state.selectedWordId].join("|");
  if (view !== lastView) {
    const backToList = state.screen === "category" && lastView.startsWith("word-card");
    window.scrollTo(0, backToList ? categoryScroll : 0);
    lastView = view;
  }
}

function renderScreen(step, words) {
  if (state.screen === "garden") return renderStickerGarden();
  if (state.screen === "category") return renderCategoryCards();
  if (state.screen === "word-card") return renderWordCard();
  if (state.screen === "phrases") return renderPhraseGroups();
  if (state.screen === "phrase-group") return renderPhraseCards();
  if (state.screen === "songs") return renderSongList();
  if (state.screen === "song") return renderSong();
  if (state.screen === "stories") return renderStoryList();
  if (state.screen === "story") return renderStory();
  if (state.screen === "lesson") return renderLesson(step, words);
  return renderHome(words);
}

function isInstalled() {
  return window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone;
}

const REFRESH_KEY = "baby-english-refreshed-from";
let refreshing = false;

// 等新版的离线文件全部下载好
function waitForWorker(worker) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("timeout")), 30000);
    const check = () => {
      if (worker.state !== "activated" && worker.state !== "redundant") return;
      window.clearTimeout(timer);
      if (worker.state === "activated") resolve();
      else reject(new Error("install failed"));
    };
    worker.addEventListener("statechange", check);
    check();
  });
}

async function refreshApp() {
  if (refreshing) return;
  refreshing = true;
  render();
  showToast("正在检查新版…");
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) {
      await registration.update();
      const worker = registration.installing || registration.waiting;
      if (worker) await waitForWorker(worker);
    } else {
      await fetch("./index.html", { cache: "reload" });
    }
    sessionStorage.setItem(REFRESH_KEY, import.meta.url);
    window.location.reload();
  } catch {
    // 没网时不重新打开，免得正在用的页面打不开
    refreshing = false;
    render();
    showToast("没连上网络，等一会儿再试");
  }
}

function showRefreshResult() {
  const from = sessionStorage.getItem(REFRESH_KEY);
  if (!from) return;
  sessionStorage.removeItem(REFRESH_KEY);
  showToast(from === import.meta.url ? "已经是最新版啦" : "换成最新版啦");
}

function renderTopBar() {
  return `
    <header class="topbar">
      <button class="brand-button" data-action="go-home" aria-label="回到首页">
        <span class="teddy-mini">🧸</span>
        <span>
          <strong>宝宝英语陪伴乐园</strong>
          <small>Teddy 每日陪学</small>
        </span>
      </button>
      <div class="top-stats" aria-label="学习进度">
        <span>⭐ ${state.progress.stars}</span>
        <span>🔥 ${currentStreak()} 天</span>
        <span>Day ${activeDay()}</span>
      </div>
      <div class="top-actions">
        <button class="refresh-btn ${refreshing ? "spinning" : ""}" data-action="refresh-app" aria-label="刷新，换成最新版" title="刷新">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 5v5h-5M19.400 10A8 8 0 1 0 20 13.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="parent-link" data-action="toggle-parent">家长区</button>
      </div>
    </header>
  `;
}

function renderHome(words) {
  const world = getStoryWorld();
  const reviewCount = getReviewWords().length;
  const done = completedToday();
  const categories = baseCategories.filter((category) => state.settings.categories.includes(category.key));
  return `
    <main class="card-home">
      <section class="today-card" style="--world-color:${world.color}">
        <button class="today-teddy" data-action="speak-hello" aria-label="听 Teddy 问好">🧸</button>
        <div class="today-copy">
          <p class="eyebrow">${done ? "今天完成啦" : "今天的闯关"} · Day ${activeDay()}</p>
          <h1>${world.emoji} ${escapeHtml(world.title)}</h1>
          <div class="today-pictures">
            ${words.map((word) => `<span role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</span>`).join("")}
            ${reviewCount ? `<small>+ ${reviewCount} 个老朋友</small>` : ""}
          </div>
        </div>
        <button class="today-start" data-action="start-lesson"><span aria-hidden="true">▶</span>${done ? "再玩一次" : "开始"}</button>
      </section>

      <nav class="play-grid" aria-label="更多玩法">
        <button class="play-card" data-action="open-songs" style="--play-color:#a56cc1"><span aria-hidden="true">🎵</span><strong>儿歌</strong></button>
        <button class="play-card" data-action="open-stories" style="--play-color:#5bb5d9"><span aria-hidden="true">📖</span><strong>小故事</strong></button>
        <button class="play-card" data-action="open-phrases" style="--play-color:#57bf7d"><span aria-hidden="true">💬</span><strong>日常短句</strong></button>
        <button class="play-card" data-action="open-garden" style="--play-color:#ffb84d"><span aria-hidden="true">🌟</span><strong>贴纸乐园</strong></button>
      </nav>

      <section class="category-section" aria-labelledby="category-title">
        <div class="section-heading">
          <h2 id="category-title">点读卡片</h2>
        </div>
        <div class="category-grid">
          ${categories.map((category) => renderCategoryButton(category)).join("")}
        </div>
      </section>
    </main>
  `;
}

function renderPickerList({ title, eyebrow, emoji, hint, items, action, unit }) {
  return `
    <main class="phrases-stage">
      <header class="phrase-hero">
        <button class="back-button" data-action="go-home">‹ 返回</button>
        <div class="phrase-hero-copy">
          <span aria-hidden="true">${emoji}</span>
          <div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${hint}</p></div>
        </div>
      </header>
      <section class="phrase-group-grid" aria-label="${title}">
        ${items.map((item) => `
          <button class="phrase-group-card" data-action="${action}" data-key="${item.key}" style="--phrase-color:${item.color}">
            <span class="phrase-group-art" aria-hidden="true">${item.emoji}</span>
            <span><strong>${escapeHtml(item.titleZh)}</strong><small>${escapeHtml(item.titleEn)} · ${(item.lines || item.pages).length} ${unit}</small></span>
            <span class="category-arrow" aria-hidden="true">›</span>
          </button>
        `).join("")}
      </section>
    </main>
  `;
}

function renderSongList() {
  return renderPickerList({
    title: "韵律儿歌", eyebrow: "Songs & Rhymes", emoji: "🎵", hint: "Teddy 念一句，我们跟着拍手念一句。",
    items: songs, action: "open-song", unit: "句",
  });
}

function currentSong() {
  return songs.find((song) => song.key === state.songKey) || songs[0];
}

function renderSong() {
  const song = currentSong();
  return `
    <main class="song-stage" style="--play-color:${song.color}">
      <header class="reader-bar">
        <button class="back-button" data-action="open-songs">‹ 儿歌</button>
        <strong>${song.emoji} ${escapeHtml(song.titleZh)}</strong>
      </header>
      <div class="song-lines">
        ${song.lines.map((line, index) => `
          <button class="song-line ${index === state.songLine ? "active" : ""}" data-action="song-line" data-index="${index}">
            <span aria-hidden="true">${line.emoji}</span>
            <span><strong>${escapeHtml(line.en)}</strong><small>${escapeHtml(line.zh)}</small></span>
          </button>
        `).join("")}
      </div>
      <button class="start-btn song-play" data-action="toggle-song">${state.songPlaying ? "⏸ 停一下" : "▶ 开始念"}</button>
    </main>
  `;
}

function markSongLine(index) {
  state.songLine = index;
  app.querySelectorAll(".song-line").forEach((element, position) => {
    element.classList.toggle("active", position === index);
    if (position === index) element.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}

function playSongFrom(index) {
  const song = currentSong();
  if (index >= song.lines.length) {
    state.songPlaying = false;
    state.songLine = -1;
    sounds.win();
    render();
    return;
  }
  markSongLine(index);
  speakTeddy(song.lines[index].en, () => {
    sounds.clap();
    later(750, () => playSongFrom(index + 1));
  });
}

function toggleSong() {
  cancelAdvance();
  state.songPlaying = !state.songPlaying;
  state.songLine = -1;
  render();
  if (state.songPlaying) later(sounds.tune(currentSong().tune), () => playSongFrom(0));
}

function speakSongLine(index) {
  const wasPlaying = state.songPlaying;
  cancelAdvance();
  state.songPlaying = false;
  if (wasPlaying) render();
  markSongLine(index);
  speakTeddy(currentSong().lines[index].en);
}

function renderStoryList() {
  return renderPickerList({
    title: "小故事", eyebrow: "Little Stories", emoji: "📖", hint: "每页一句话，点图片再听一遍。",
    items: stories, action: "open-story", unit: "页",
  });
}

function currentStory() {
  return stories.find((story) => story.key === state.storyKey) || stories[0];
}

// 翻页按钮放在卡片左右两边，平板上两只手的拇指正好够得着。
function sideButton(side, action, label, disabled = false) {
  return `<button class="side-btn ${side}" data-action="${action}" aria-label="${label}" ${disabled ? "disabled" : ""}><b aria-hidden="true">${side === "prev" ? "‹" : "›"}</b><span>${label}</span></button>`;
}

function renderStory() {
  const story = currentStory();
  const total = story.pages.length;
  const page = story.pages[state.storyPage];
  const body = page
    ? `
      <button class="story-page" data-action="story-again" aria-label="再听一遍">
        <span class="story-art n${page.art.length}" aria-hidden="true">${page.art.map((item) => `<span>${item}</span>`).join("")}</span>
        <strong>${escapeHtml(page.en)}</strong>
        <small>${escapeHtml(page.zh)}</small>
        <span class="phrase-listen">🔊 点一下再听</span>
      </button>`
    : `
      <div class="story-page">
        <span class="story-art n1" aria-hidden="true"><span>🌟</span></span>
        <strong>The end!</strong>
        <small>故事讲完啦，你真棒！</small>
        <button class="kid-choice" data-action="story-restart">再听一遍</button>
      </div>`;
  return `
    <main class="story-stage" style="--play-color:${story.color}">
      <header class="reader-bar">
        <button class="back-button" data-action="open-stories">‹ 故事</button>
        <strong>${story.emoji} ${escapeHtml(story.titleZh)}</strong>
        <span>${Math.min(state.storyPage + 1, total)} / ${total}</span>
      </header>
      <div class="side-nav">
        ${sideButton("prev", "story-prev", "上一页", state.storyPage === 0)}
        ${body}
        ${page ? sideButton("next", "story-next", "下一页") : sideButton("next", "open-stories", "换个故事")}
      </div>
    </main>
  `;
}

function goToStoryPage(index) {
  const story = currentStory();
  state.storyPage = Math.max(0, Math.min(story.pages.length, index));
  render();
  const page = story.pages[state.storyPage];
  if (page) {
    speakTeddy(page.en);
  } else {
    sounds.win();
    speakTeddy("The end! Good job!");
  }
}

function phraseGroupByKey(key) {
  return phraseGroups.find((group) => group.key === key) || phraseGroups[0];
}

function renderPhraseGroups() {
  return `
    <main class="phrases-stage">
      <header class="phrase-hero">
        <button class="back-button" data-action="go-home" aria-label="返回卡片首页">‹ 返回</button>
        <div class="phrase-hero-copy">
          <span aria-hidden="true">💬</span>
          <div>
            <p class="eyebrow">Short Sentences</p>
            <h1>日常短句卡</h1>
            <p>先选一个生活场景，再点短句听 Teddy 说。</p>
          </div>
        </div>
      </header>
      <section class="phrase-group-grid" aria-label="短句场景">
        ${phraseGroups.map((group) => `
          <button class="phrase-group-card" data-action="open-phrase-group" data-phrase-group-key="${group.key}" style="--phrase-color:${group.color}">
            <span class="phrase-group-art" aria-hidden="true">${group.emoji}</span>
            <span><strong>${escapeHtml(group.labelZh)}</strong><small>${escapeHtml(group.labelEn)} · ${group.phrases.length} 句</small></span>
            <span class="category-arrow" aria-hidden="true">›</span>
          </button>
        `).join("")}
      </section>
    </main>
  `;
}

function renderPhraseCards() {
  const group = phraseGroupByKey(state.selectedPhraseGroupKey);
  return `
    <main class="phrase-cards-stage" style="--phrase-color:${group.color}">
      <header class="phrase-cards-head">
        <button class="back-button" data-action="back-to-phrases">‹ 短句分类</button>
        <div class="phrase-group-title">
          <span aria-hidden="true">${group.emoji}</span>
          <div><p class="eyebrow">${escapeHtml(group.labelEn)}</p><h1>${escapeHtml(group.labelZh)}</h1></div>
        </div>
        <p>点任意一张卡片听发音，愿意跟着说一次就很棒。</p>
      </header>
      <section class="phrase-card-grid" aria-label="${escapeHtml(group.labelZh)}短句">
        ${group.phrases.map((phrase) => `
          <button class="phrase-card" data-action="speak-phrase" data-phrase="${escapeAttr(phrase.en)}">
            <span class="phrase-emoji" aria-hidden="true">${phrase.emoji}</span>
            <strong>${escapeHtml(phrase.en)}</strong>
            <small>${escapeHtml(phrase.zh)}</small>
            <span class="phrase-listen">🔊 点我听一听</span>
          </button>
        `).join("")}
      </section>
    </main>
  `;
}

function renderCategoryButton(category) {
  const count = wordBank.filter((word) => word.categoryKey === category.key).length;
  return `
    <button class="category-card" data-action="open-category" data-category-key="${escapeAttr(category.key)}" style="--category-color:${category.color}">
      <span class="category-art" aria-hidden="true">${category.emoji}</span>
      <span class="category-copy">
        <strong>${escapeHtml(category.labelZh)}</strong>
        <small>${escapeHtml(category.labelEn)} · ${count} 张</small>
      </span>
      <span class="category-arrow" aria-hidden="true">›</span>
    </button>
  `;
}

function selectedCategory() {
  return categoryByKey(state.selectedCategoryKey) || baseCategories[0];
}

function selectedCategoryWords() {
  return wordBank.filter((word) => word.categoryKey === selectedCategory().key);
}

function renderCategoryCards() {
  const category = selectedCategory();
  const words = selectedCategoryWords();
  return `
    <main class="cards-stage" style="--category-color:${category.color}">
      <header class="cards-stage-head">
        <button class="back-button" data-action="go-home" aria-label="返回分类首页">‹ 返回</button>
        <div class="category-title">
          <span>${category.emoji}</span>
          <div><p class="eyebrow">${escapeHtml(category.labelEn)}</p><h1>${escapeHtml(category.labelZh)}卡片</h1></div>
        </div>
        <p>想学哪一个，就点哪一张。每张卡片都可以反复听。</p>
      </header>
      <section class="word-card-grid" aria-label="${escapeHtml(category.labelZh)}单词卡">
        ${words.map((word) => `
          <button class="browse-word-card" data-action="open-word-card" data-word-id="${word.id}" style="--word-color:${word.color}" aria-label="打开 ${escapeHtml(word.en)} 卡片">
            <span class="browse-word-art" role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</span>
            <strong>${escapeHtml(word.en)}</strong>
            <small class="word-translation">${escapeHtml(word.zh || "中文释义待补充")}</small>
            <small>点我听发音</small>
          </button>
        `).join("")}
      </section>
    </main>
  `;
}

function renderWordCard() {
  const words = selectedCategoryWords();
  let index = words.findIndex((word) => word.id === state.selectedWordId);
  if (index < 0) index = 0;
  const word = words[index];
  if (!word) return renderCategoryCards();
  return `
    <main class="single-card-stage" style="--word-color:${word.color}">
      <header class="single-card-nav">
        <button class="back-button" data-action="back-to-category">‹ ${escapeHtml(word.categoryLabelZh)}</button>
        <span>${index + 1} / ${words.length}</span>
      </header>
      <div class="side-nav">
      ${sideButton("prev", "previous-card", "上一张", index === 0)}
      <button class="learning-flashcard" data-action="speak-word" data-word-id="${word.id}" aria-label="播放 ${escapeHtml(word.en)} 的发音">
        <p class="eyebrow">Tap to listen · 点卡片听发音</p>
        <div class="flashcard-art" role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</div>
        <h1>${escapeHtml(word.en)}</h1>
        <p class="word-translation large-translation">${escapeHtml(word.zh || "中文释义待补充")}</p>
        <p class="word-sentence">${escapeHtml(sentenceFor(word))}</p>
        <span class="listen-button">🔊 点卡片再听一次</span>
      </button>
      ${sideButton("next", "next-card", "下一张", index === words.length - 1)}
      </div>
      <nav class="card-switcher" aria-label="随机换卡">
        <button class="random-card" data-action="random-card">🎲 随便换一张</button>
      </nav>
    </main>
  `;
}

function renderStickerGarden() {
  const collected = state.progress.stickers.map(normalizeSticker).filter(Boolean);
  const collectedIds = new Set(collected.map((item) => item.id));
  const friends = unlockedFriends();
  return `
    <main class="garden-stage">
      <section class="garden-hero">
        <div class="teddy-small">🧸</div>
        <div>
          <p class="eyebrow">Sticker Garden</p>
          <h1>贴纸乐园</h1>
          <p>每完成一天，Teddy 就送一个新贴纸。连续坚持，还会有小动物来做朋友。</p>
        </div>
        <button class="soft-btn" data-action="go-home">回到首页</button>
      </section>

      <section class="collection-grid">
        <div class="collection-panel">
          <h2>我的贴纸</h2>
          <div class="sticker-grid">
            ${stickerCatalog
              .map(
                (sticker) => `
                  <div class="sticker-card ${collectedIds.has(sticker.id) ? "unlocked" : "locked"}">
                    <span>${collectedIds.has(sticker.id) ? sticker.emoji : "🔒"}</span>
                    <strong>${escapeHtml(sticker.zh)}</strong>
                    <small>${collectedIds.has(sticker.id) ? sticker.name : "完成学习解锁"}</small>
                  </div>
                `
              )
              .join("")}
          </div>
        </div>
        <div class="collection-panel">
          <h2>小动物伙伴</h2>
          <div class="friend-grid">
            ${friendCatalog
              .map(
                (friend) => {
                  const unlocked = friends.some((item) => item.id === friend.id);
                  return `
                    <div class="friend-card ${unlocked ? "unlocked" : "locked"}">
                      <span>${unlocked ? friend.emoji : "🔒"}</span>
                      <strong>${escapeHtml(friend.zh)}</strong>
                      <small>${unlocked ? "已加入 Teddy 小队" : `${friend.needDays} 天后解锁`}</small>
                    </div>
                  `;
                }
              )
              .join("")}
          </div>
        </div>
      </section>
    </main>
  `;
}

function renderMiniWord(word) {
  if (!word) return "";
  return `
    <button class="mini-word" data-action="speak-word" data-word-id="${word.id}" style="--word-color:${word.color}">
      <span role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</span>
      <strong>${escapeHtml(word.en)}</strong>
      <small>${escapeHtml(word.zh || "英文卡片")}</small>
    </button>
  `;
}

function renderLesson(step, words) {
  return `
    <main class="lesson-stage">
      <header class="lesson-bar">
        <button class="lesson-exit" data-action="go-home" aria-label="回到首页">‹</button>
        ${renderProgressRail()}
        <span class="lesson-stars">⭐ ${state.progress.stars}</span>
      </header>
      <section class="lesson-card ${step.key}">
        ${renderStepContent(step, words)}
      </section>
    </main>
  `;
}

function renderProgressRail() {
  return `
    <nav class="lesson-dots" aria-label="今日学习流程">
      ${steps
        .map(
          (step, index) => `
            <button class="lesson-dot ${index === state.stepIndex ? "active" : ""} ${index < state.stepIndex ? "done" : ""}" data-action="jump-step" data-step-index="${index}" aria-label="${step.short}" ${index === state.stepIndex ? 'aria-current="step"' : ""} ${index > state.maxStepIndex ? "disabled" : ""}></button>
          `
        )
        .join("")}
    </nav>
  `;
}

function renderStepContent(step, words) {
  if (step.key === "hello") return renderHelloStep();
  if (step.key.startsWith("word-")) return renderWordStep(step, words);
  if (step.key === "game") return renderGameStep();
  if (step.key === "speak") return renderSpeakStep(words);
  if (step.key === "reward") return renderRewardStep(words);
  return renderReportStep(words);
}

function renderHelloStep() {
  const world = getStoryWorld();
  return `
    <div class="lesson-center">
      <div class="teddy-big">🧸</div>
      <p class="eyebrow">Story Quest · ${escapeHtml(world.titleEn)}</p>
      <h2>${escapeHtml(world.line)}</h2>
      <p class="large-copy">今天认识 3 个新朋友，再去${escapeHtml(world.title)}闯关！</p>
      <div class="choice-row two">
        <button class="kid-choice" data-action="speak-line" data-line="${escapeAttr(`${world.line} Are you ready?`)}">🔊 听 Teddy</button>
        <button class="kid-choice primary" data-action="next-step">Ready!</button>
      </div>
    </div>
  `;
}

function renderWordStep(step, words) {
  const index = Number(step.key.split("-")[1]);
  const word = words[index] || words[0];
  return `
    <div class="word-learn">
      <div class="word-picture" style="--word-color:${word.color}">
        <span role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</span>
      </div>
      <div class="word-copy">
        <p class="eyebrow">New Word ${index + 1} / 3</p>
        <h2>${escapeHtml(word.en)}</h2>
        <p class="word-translation lesson-translation">${escapeHtml(word.zh || "中文释义待补充")}</p>
        <p>${escapeHtml(word.categoryLabelZh)} · Teddy 说：${escapeHtml(sentenceFor(word))}</p>
      </div>
      <div class="choice-row two">
        <button class="kid-choice" data-action="speak-line" data-line="${escapeAttr(`${sentenceFor(word)} ${word.en}.`)}">🔊 听一听</button>
        <button class="kid-choice primary" data-action="next-step">我认识啦</button>
      </div>
    </div>
  `;
}

function currentTarget() {
  const targets = getGameTargets();
  return targets[state.gameTargetIndex] || targets[0];
}

function renderGameStep() {
  const targets = getGameTargets();
  const target = currentTarget();
  const world = worldOf(target);
  const options = getGameOptions(target);
  const isReview = state.gameTargetIndex >= getPlanWords().length;
  const showHint = state.gameTried.length >= 2;
  const fresh = !state.gameTried.length && !state.feedback;
  return `
    <div class="quest" style="--world-color:${world.color}">
      <div class="quest-ask">
        <button class="quest-speaker" data-action="ask-again" aria-label="再听一遍题目">🔊</button>
        <div>
          <h2>${escapeHtml(world.ask(target.en))}</h2>
          <p>${isReview ? "🔁 老朋友又来啦" : `${escapeHtml(world.title)}`} · 点大喇叭再听一遍</p>
        </div>
        <span class="quest-teddy ${state.feedbackTone === "good" ? "cheer" : ""}" aria-hidden="true">🧸</span>
      </div>
      <div class="quest-scene" aria-label="已完成 ${state.storyCollected.length} / ${targets.length}">
        <span class="quest-place" aria-hidden="true">${world.emoji}</span>
        ${targets
          .map((word, index) => {
            const filled = state.storyCollected.includes(word.id);
            return `<span class="quest-slot ${filled ? "filled" : ""} ${index === state.gameTargetIndex ? "current" : ""}">${filled ? word.emoji : ""}</span>`;
          })
          .join("")}
      </div>
      <div class="quest-options n${options.length} ${fresh ? "fresh" : ""}">
        ${options
          .map((word) => {
            const tried = state.gameTried.includes(word.id);
            const hint = showHint && word.id === target.id;
            return `
              <button class="quest-option ${tried ? "tried" : ""} ${hint ? "hint" : ""}" data-action="game-pick" data-word-id="${word.id}" style="--word-color:${word.color}" aria-label="${escapeHtml(word.en)}" ${tried ? "disabled" : ""}>
                <span aria-hidden="true">${word.emoji}</span>
              </button>
            `;
          })
          .join("")}
      </div>
      <div class="quest-feedback ${state.feedbackTone}" role="status">${escapeHtml(state.feedback)}</div>
    </div>
  `;
}

function renderSpeakStep(words) {
  const word = words[0];
  return `
    <div class="lesson-center">
      <div class="word-picture medium" style="--word-color:${word.color}">
        <span role="img" aria-label="${escapeHtml(word.en)}">${word.emoji}</span>
      </div>
      <p class="eyebrow">AI 口语跟读</p>
      <h2>Say ${escapeHtml(word.en)}</h2>
      <p class="large-copy">第一版先鼓励孩子开口。点麦克风后，和 Teddy 一起说。</p>
      <div class="choice-row two">
        <button class="kid-choice" data-action="speak-line" data-line="${escapeAttr(`Say ${word.en}. ${word.en}.`)}">🔊 Teddy 先说</button>
        <button class="kid-choice primary" data-action="pretend-record">🎤 我说啦</button>
      </div>
      <div class="feedback-line ${state.feedbackTone}">${state.feedback || "孩子愿意开口，就已经很棒。"}</div>
    </div>
  `;
}

function renderRewardStep() {
  if (completedToday()) {
    return `
      <div class="lesson-center reward-scene">
        <div class="teddy-big clap">🧸</div>
        <p class="eyebrow">Star Reward</p>
        <h2>You did it!</h2>
        <p class="large-copy">今天的奖励已经领过啦，明天再来拿新贴纸。</p>
        <button class="start-btn" data-action="next-step">看今天的报告</button>
      </div>
    `;
  }

  const sticker = getStickerReward();
  const nextFriend = nextFriendToUnlock();
  return `
    <div class="lesson-center reward-scene">
      <div class="confetti" aria-hidden="true">🎉 ⭐ 🎈</div>
      <div class="teddy-big clap">🧸</div>
      <p class="eyebrow">Star Reward</p>
      <h2>You did it!</h2>
      <p class="large-copy">今天完成后可以获得 8 颗星和一个新贴纸。</p>
      <div class="reward-box">
        <span>⭐ +8</span>
        <span>${sticker.emoji} ${escapeHtml(sticker.zh)}</span>
        <span>${nextFriend ? `再坚持，解锁 ${escapeHtml(nextFriend.zh)}` : "小动物小队已集齐"}</span>
      </div>
      <button class="start-btn" data-action="finish-day">领取奖励</button>
    </div>
  `;
}

function renderReportStep(words) {
  const session = state.sessionReport;
  const reportWords = session?.words || words;
  const reportDay = session?.day || activeDay();
  const report = session?.report || state.progress.reports.find((item) => item.day === reportDay) || buildReport(reportWords);
  const world = session?.world || getStoryWorld(reportDay);
  const sticker = session?.sticker || getStickerReward(reportDay);
  return `
    <div class="report-grid">
      <section class="report-card">
        <p class="eyebrow">Bye bye report</p>
        <h2>Day ${reportDay}</h2>
        <p>Teddy 今天很开心，孩子完成了${escapeHtml(world.title)}的小闯关。</p>
        <div class="report-list">
          <strong>今日场景</strong>
          <span>${world.emoji} ${escapeHtml(world.title)} · ${escapeHtml(world.titleEn)}</span>
        </div>
        <div class="report-list">
          <strong>今天学习</strong>
          ${reportWords.map((word) => `<span>${word.emoji} ${escapeHtml(word.en)}</span>`).join("")}
        </div>
        ${getReviewWords().length ? `
        <div class="report-list">
          <strong>复习旧词</strong>
          ${getReviewWords().map((word) => `<span>${word.emoji} ${escapeHtml(word.en)}</span>`).join("")}
        </div>` : ""}
        <div class="report-list">
          <strong>今日奖励</strong>
          <span>⭐ +8 · ${sticker.emoji} ${escapeHtml(sticker.zh)}</span>
        </div>
        <div class="report-list">
          <strong>表现</strong>
          <span>${escapeHtml(report.performance)}</span>
        </div>
        <div class="report-list">
          <strong>明天建议</strong>
          <span>${escapeHtml(report.tomorrow)}</span>
        </div>
      </section>
      <section class="parent-tip-card report-parent">
        <h2>爸爸/妈妈陪练</h2>
        <p>${escapeHtml(report.parentTask)}</p>
        <button class="soft-btn" data-action="speak-line" data-line="${escapeAttr(`${world.question} ${reportWords[0]?.en || "apple"}.`)}">🔊 播放亲子句子</button>
        <button class="start-btn" data-action="go-home">Bye bye</button>
      </section>
    </div>
  `;
}

function voiceLabel(voice) {
  const name = voice.name.replace(/^Microsoft\s+/i, "").replace(/\s+-\s+.*$/, "").replace(/\s+Online\s*\(Natural\)/i, "（自然）");
  const region = { US: "美音", GB: "英音", AU: "澳音", CA: "加拿大", IN: "印度" }[voice.lang.slice(3, 5).toUpperCase()] || voice.lang;
  return `${name} · ${region}${voice.localService ? "" : " · 需联网"}`;
}

function renderVoiceSettings() {
  const voices = listVoices();
  const auto = pickVoice();
  const options = (list, current) =>
    list.map(([value, label]) => `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`).join("");
  return `
    <section class="parent-box wide">
      <h3>Teddy 的声音</h3>
      ${voices.length
        ? `<p>声音由这台设备和浏览器提供。用 Edge 浏览器打开，通常会多出更自然的“自然”音色。</p>`
        : "<p>这台设备暂时没有找到英语音色，请换 Edge 或 Chrome 浏览器打开。</p>"}
      <div class="voice-grid">
        <label>音色
          <select class="form-field" data-action="set-voice">
            <option value="">自动选择${auto && !state.settings.voice ? `（${escapeHtml(voiceLabel(auto))}）` : ""}</option>
            ${voices.map((voice) => `<option value="${escapeAttr(voice.voiceURI)}" ${voice.voiceURI === state.settings.voice ? "selected" : ""}>${escapeHtml(voiceLabel(voice))}</option>`).join("")}
          </select>
        </label>
        <label>语速<select class="form-field" data-action="set-rate">${options(rateOptions, state.settings.rate)}</select></label>
        <label>音调<select class="form-field" data-action="set-pitch">${options(pitchOptions, state.settings.pitch)}</select></label>
      </div>
      <div class="form-actions"><button class="soft-btn" data-action="try-voice">🔊 试听</button></div>
    </section>
  `;
}

function tryVoice() {
  speakTeddy("Hello! I'm Teddy! Put the apple in the basket!");
}

function changeVoice(key, value) {
  state.settings[key] = value;
  saveSettings();
  setVoiceStyle({ [key]: value });
  tryVoice();
}

function renderParentDrawer(words) {
  const latestReports = state.progress.reports.slice(0, 3);
  return `
    <aside class="parent-drawer">
      <div class="drawer-head">
        <div>
          <p class="eyebrow">Parent Mode</p>
          <h2>家长陪学与设置</h2>
        </div>
        <button class="parent-link" data-action="toggle-parent">关闭</button>
      </div>
      <div class="parent-grid">
        <section class="parent-box">
          <h3>今天陪学建议</h3>
          <p>指着 ${escapeHtml(words[0]?.en || "apple")} 的图片问：<strong>${escapeHtml(getStoryWorld().question)}</strong></p>
          <p>孩子答不出也没关系，家长跟 Teddy 一起说一遍就可以。</p>
        </section>
        <section class="parent-box">
          <h3>最近报告</h3>
          ${
            latestReports.length
              ? latestReports.map((report) => `<p>Day ${report.day}：${report.words.join(", ")}</p>`).join("")
              : "<p>完成一次今日学习后，这里会出现成长报告。</p>"
          }
        </section>
        ${renderVoiceSettings()}
        <section class="parent-box">
          <h3>闯关难度</h3>
          <select class="form-field full" data-action="set-level" aria-label="闯关难度">
            ${[["auto", "自动：新词简单，学熟了变难"], ["easy", "简单：3 选 1，图片差别大"], ["hard", "挑战：4 选 1，同类词里找"]]
              .map(([value, label]) => `<option value="${value}" ${state.settings.level === value ? "selected" : ""}>${label}</option>`)
              .join("")}
          </select>
          <label class="check-row"><input type="checkbox" data-action="set-sound" ${state.settings.sound ? "checked" : ""} /> 播放音效</label>
        </section>
        <section class="parent-box">
          <h3>安装</h3>
          <p>${isInstalled() ? "已经安装到这台设备。" : "安装后可以像 App 一样从桌面打开。"}</p>
          ${isInstalled() ? "" : '<button class="soft-btn" data-action="install-app">安装到桌面</button>'}
        </section>
        <section class="parent-box wide">
          <h3>首页显示哪些卡片分类</h3>
          <p>建议不超过 12 个，孩子更容易选。关闭家长区后生效。</p>
          <div class="category-checks">
            ${baseCategories.map((category) => `
              <label><input type="checkbox" data-action="set-category" value="${category.key}" ${state.settings.categories.includes(category.key) ? "checked" : ""} /> ${category.emoji} ${escapeHtml(category.labelZh)}</label>
            `).join("")}
          </div>
          <div class="form-actions"><button class="soft-btn" data-action="reset-categories">恢复推荐分类</button></div>
        </section>
        <section class="parent-box wide">
          <h3>新增词汇</h3>
          <div class="form-grid">
            <input class="form-field full" placeholder="English word, like apple" value="${escapeHtml(state.newWord.en)}" data-action="new-en" />
            <input class="form-field" placeholder="Emoji, like 🍎" value="${escapeHtml(state.newWord.emoji)}" data-action="new-emoji" />
            <input class="form-field" placeholder="Color, like #ff7b54" value="${escapeHtml(state.newWord.color)}" data-action="new-color" />
            <select class="form-field" data-action="new-category">
              ${baseCategories.map((category) => `<option value="${category.key}" ${category.key === state.newWord.categoryKey ? "selected" : ""}>${category.emoji} ${category.labelZh}</option>`).join("")}
            </select>
          </div>
          <div class="form-actions">
            <button class="soft-btn" data-action="add-word">添加到词库</button>
            <button class="soft-btn" data-action="export-custom">导出备份</button>
            <button class="soft-btn" data-action="clear-custom">清空自定义</button>
          </div>
        </section>
      </div>
    </aside>
  `;
}

// 同一题的选项保持不变，答错后不会换位置；图标相同的词不会同时出现。
function getGameOptions(target) {
  if (state.gameOptions?.targetId !== target.id) {
    state.gameOptions = { targetId: target.id, words: buildGameOptions(target) };
  }
  return state.gameOptions.words;
}

// 刚学的词用差别大的图；学熟后换成同类词，提高一点难度。
function isHardQuestion(target) {
  if (state.settings.level !== "auto") return state.settings.level === "hard";
  return (state.progress.learned[target.en.toLowerCase()]?.box || 0) >= 1;
}

function confusable(a, b) {
  const [first, second] = [a.en.toLowerCase(), b.en.toLowerCase()];
  return (
    first === second ||
    a.emoji === b.emoji ||
    a.zh === b.zh ||
    lookAlikes.some((group) => group.includes(first) && group.includes(second))
  );
}

function buildGameOptions(target) {
  const hard = isHardQuestion(target);
  const targetWorld = worldOf(target).id;
  // 颜色和形状只跟同类比，否则“绿色”旁边的青蛙也算对。
  const sameOnly = ["rainbow-room", "shape-house"].includes(targetWorld);
  const same = [];
  const other = [];
  dailyPlan.forEach((entry) => {
    if (!sameOnly && ["rainbow-room", "shape-house"].includes(entry.world)) return;
    const list = entry.world === targetWorld ? same : other;
    list.push(...entry.words.map(findWord).filter(Boolean));
  });
  const candidates = hard || sameOnly ? [...shuffle(same), ...shuffle(other)] : [...shuffle(other), ...shuffle(same)];
  const options = [target];
  for (const word of candidates) {
    if (options.length === (hard ? 4 : 3)) break;
    if (!options.some((item) => confusable(item, word))) options.push(word);
  }
  return shuffle(options);
}

function buildReport(words) {
  const easyWord = words[0];
  const world = getStoryWorld();
  const results = Object.entries(state.gameResults);
  const missed = results.filter(([, firstTry]) => !firstTry).map(([en]) => en);
  const right = results.length - missed.length;
  return {
    performance: missed.length
      ? `${results.length} 题里有 ${right} 题第一次就答对。还不太熟：${missed.join("、")}。`
      : `${results.length} 题全部第一次就答对，真棒！`,
    tomorrow: missed.length ? `${missed.join("、")} 会在接下来几天的闯关里再次出现。` : "明天认识 3 个新朋友，也会复习今天的词。",
    parentTask: `指着 ${easyWord.en} 问孩子：${world.question} 孩子回答 ${easyWord.en} 后，可以说 ${world.ask(easyWord.en)}`,
  };
}

function finishDay() {
  if (completedToday()) {
    nextStep();
    return;
  }

  const completedDay = state.progress.day;
  const world = getStoryWorld(completedDay);
  const words = getPlanWords();
  const sticker = getStickerReward(completedDay);
  const report = buildReport(words);
  const review = getReviewWords().map((word) => word.en.toLowerCase());

  state.progress.learned = updateLearned(state.progress.learned, state.gameResults, completedDay);
  state.progress.todayReview = review;
  state.progress.stars += 8;
  state.progress.streak = currentStreak() + 1;
  state.progress.lastCompleted = todayKey();
  state.progress.stickers = [sticker.id, ...state.progress.stickers.filter((item) => normalizeSticker(item)?.id !== sticker.id)].slice(0, 20);
  state.progress.reports = [
    {
      day: completedDay,
      date: todayKey(),
      world: world.title,
      sticker: sticker.zh,
      words: words.map((word) => word.en),
      ...report,
    },
    ...state.progress.reports,
  ].slice(0, 7);
  state.progress.day = completedDay + 1;
  state.sessionReport = { day: completedDay, world, sticker, words, report };
  saveProgress();
  state.stepIndex = steps.findIndex((step) => step.key === "report");
  state.maxStepIndex = state.stepIndex;
  state.feedback = "";
  state.feedbackTone = "";
  sounds.win();
  speakTeddy("You did it! Good job! Bye bye!");
  render();
}

// 答对或跟读后会停一下再前进；busy 期间忽略其他点击，避免连点跳关。
let busy = false;
let timers = [];

function later(delay, callback) {
  timers.push(window.setTimeout(callback, delay));
}

function cancelAdvance() {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers = [];
  busy = false;
  stopSpeaking();
  document.querySelectorAll(".flying-word").forEach((element) => element.remove());
}

// 念完并且至少过了 minimum 毫秒才继续。
function speakThen(text, minimum, callback) {
  let waiting = 2;
  const done = () => {
    waiting -= 1;
    if (waiting === 0) {
      busy = false;
      callback();
    }
  };
  busy = true;
  later(minimum, done);
  speakTeddy(text, done);
}

function resetGame() {
  state.gameTargetIndex = 0;
  state.storyCollected = [];
  state.gameOptions = null;
  state.gameTried = [];
}

function askTarget() {
  const target = currentTarget();
  speakTeddy(worldOf(target).ask(target.en));
}

// 孩子不识字，所以进入每一步都自动读出来。
function announceStep() {
  const key = steps[state.stepIndex].key;
  const words = getPlanWords();
  if (key === "hello") speakTeddy(`${getStoryWorld().line} Are you ready?`);
  if (key.startsWith("word-")) {
    const word = words[Number(key.split("-")[1])] || words[0];
    speakTeddy(`${word.en}. ${sentenceFor(word)}`);
  }
  if (key === "game") askTarget();
  if (key === "speak") speakTeddy(`Say: ${words[0].en}.`);
}

function goToStep(index) {
  cancelAdvance();
  state.screen = "lesson";
  state.stepIndex = Math.min(index, steps.length - 1);
  state.maxStepIndex = Math.max(state.maxStepIndex, state.stepIndex);
  state.feedback = "";
  state.feedbackTone = "";
  if (steps[state.stepIndex].key === "game") resetGame();
  render();
  announceStep();
}

function jumpToStep(index) {
  if (index <= state.maxStepIndex) goToStep(index);
}

function nextStep() {
  if (!busy) goToStep(state.stepIndex + 1);
}

function startLesson() {
  state.maxStepIndex = 0;
  state.gameResults = {};
  state.sessionReport = null;
  goToStep(0);
}

function goHome() {
  cancelAdvance();
  state.screen = "home";
  state.songPlaying = false;
  state.feedback = "";
  state.feedbackTone = "";
  state.sessionReport = null;
  render();
}

function openCategory(key) {
  state.selectedCategoryKey = key;
  state.selectedWordId = "";
  state.screen = "category";
  render();
}

function openWordCard(id) {
  categoryScroll = window.scrollY;
  state.selectedWordId = id;
  state.screen = "word-card";
  const word = wordBank.find((item) => item.id === id);
  render();
  if (word) speakTeddy(word.en);
}

function moveWordCard(direction) {
  const words = selectedCategoryWords();
  const currentIndex = Math.max(0, words.findIndex((word) => word.id === state.selectedWordId));
  let nextIndex = currentIndex + direction;
  if (direction === 0) nextIndex = Math.floor(Math.random() * words.length);
  nextIndex = Math.max(0, Math.min(words.length - 1, nextIndex));
  const word = words[nextIndex];
  if (!word) return;
  state.selectedWordId = word.id;
  render();
  speakTeddy(word.en);
}

// 让选中的图片飞进场景里的格子。
function flyToSlot(id) {
  const from = app.querySelector(`.quest-option[data-word-id="${CSS.escape(id)}"] span`);
  const to = app.querySelector(".quest-slot.current");
  if (!from || !to || !from.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const clone = from.cloneNode(true);
  clone.className = "flying-word";
  clone.style.cssText = `left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px;font-size:${getComputedStyle(from).fontSize}`;
  document.body.appendChild(clone);
  const x = end.left + end.width / 2 - start.left - start.width / 2;
  const y = end.top + end.height / 2 - start.top - start.height / 2;
  clone.animate(
    [
      { transform: "translate(0, 0) scale(1)" },
      { transform: `translate(${x / 2}px, ${y / 2 - 60}px) scale(1.15) rotate(10deg)`, offset: 0.5 },
      { transform: `translate(${x}px, ${y}px) scale(0.45)` },
    ],
    { duration: 600, easing: "ease-in-out", fill: "forwards" }
  );
  later(620, () => clone.remove());
}

function handleGamePick(id) {
  if (busy) return;
  const targets = getGameTargets();
  const target = currentTarget();
  const world = worldOf(target);
  const name = target.en.toLowerCase();

  if (id !== target.id) {
    // 只记第一次的结果，重玩不会改掉
    if (!(name in state.gameResults)) state.gameResults[name] = false;
    state.gameTried.push(id);
    state.feedback = "Nice try! Listen again.";
    state.feedbackTone = "warm";
    sounds.wrong();
    render();
    speakTeddy(`Nice try! ${world.ask(target.en)}`);
    return;
  }

  if (!(name in state.gameResults)) state.gameResults[name] = true;
  const line = `${praiseLines[Math.floor(Math.random() * praiseLines.length)]} ${world.done(target.en)}`;
  sounds.correct();
  flyToSlot(id);
  speakThen(line, 1500, () => {
    if (state.gameTargetIndex >= targets.length - 1) {
      nextStep();
      return;
    }
    state.gameTargetIndex += 1;
    state.gameTried = [];
    state.feedback = "";
    state.feedbackTone = "";
    render();
    askTarget();
  });
  later(600, () => {
    state.storyCollected = [...new Set([...state.storyCollected, target.id])];
    state.feedback = line;
    state.feedbackTone = "good";
    render();
  });
}

function pretendRecord() {
  if (busy) return;
  state.feedback = "Great! You did it!";
  state.feedbackTone = "good";
  sounds.correct();
  render();
  speakThen("Great! You did it!", 900, nextStep);
}

function addCustomWord() {
  const { en, emoji, color, categoryKey } = state.newWord;
  const cleaned = en.trim();
  if (!cleaned) {
    showToast("先输入一个英文单词");
    return;
  }

  const category = categoryByKey(categoryKey);
  state.customWords.unshift({
    id: `custom-${Date.now()}`,
    en: cleaned,
    emoji: emoji.trim() || "✨",
    color: color.trim() || "#ff7b54",
    categoryKey,
    categoryLabel: category?.labelEn || "Custom",
    categoryLabelZh: category?.labelZh || "自定义",
    categoryEmoji: category?.emoji || "✨",
    isCustom: true,
  });

  saveCustomWords();
  refreshWordBank();
  state.newWord.en = "";
  render();
  showToast("已经加进词库啦");
}

function exportCustomWords() {
  const blob = new Blob([JSON.stringify(state.customWords, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "english-kids-custom-words.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("备份已导出");
}

function clearCustomWords() {
  if (!window.confirm("要清空本地自定义单词吗？")) return;
  state.customWords = [];
  saveCustomWords();
  refreshWordBank();
  render();
  showToast("本地自定义已清空");
}

function updateForm(field, value) {
  state.newWord[field] = value;
}

function bindEvents() {
  app.querySelectorAll("[data-action]").forEach((element) => {
    const action = element.dataset.action;
    if (action === "start-lesson") element.addEventListener("click", startLesson);
    if (action === "go-home") element.addEventListener("click", goHome);
    if (action === "install-app") element.addEventListener("click", installApp);
    if (action === "open-category") element.addEventListener("click", () => openCategory(element.dataset.categoryKey));
    if (action === "open-word-card") element.addEventListener("click", () => openWordCard(element.dataset.wordId));
    if (action === "back-to-category") {
      element.addEventListener("click", () => {
        state.screen = "category";
        render();
      });
    }
    if (action === "previous-card") element.addEventListener("click", () => moveWordCard(-1));
    if (action === "next-card") element.addEventListener("click", () => moveWordCard(1));
    if (action === "random-card") element.addEventListener("click", () => moveWordCard(0));
    if (action === "ask-again") element.addEventListener("click", () => !busy && askTarget());
    if (action === "open-songs" || action === "open-stories") {
      element.addEventListener("click", () => {
        cancelAdvance();
        state.songPlaying = false;
        state.songLine = -1;
        state.screen = action === "open-songs" ? "songs" : "stories";
        render();
      });
    }
    if (action === "open-song") {
      element.addEventListener("click", () => {
        state.songKey = element.dataset.key;
        state.songLine = -1;
        state.screen = "song";
        render();
      });
    }
    if (action === "song-line") element.addEventListener("click", () => speakSongLine(Number(element.dataset.index)));
    if (action === "toggle-song") element.addEventListener("click", toggleSong);
    if (action === "open-story") {
      element.addEventListener("click", () => {
        state.storyKey = element.dataset.key;
        state.screen = "story";
        goToStoryPage(0);
      });
    }
    if (action === "story-prev") element.addEventListener("click", () => goToStoryPage(state.storyPage - 1));
    if (action === "story-next") element.addEventListener("click", () => goToStoryPage(state.storyPage + 1));
    if (action === "story-restart") element.addEventListener("click", () => goToStoryPage(0));
    if (action === "story-again") element.addEventListener("click", () => speakTeddy(currentStory().pages[state.storyPage].en));
    if (action === "set-level") {
      element.addEventListener("change", (event) => {
        state.settings.level = event.target.value;
        state.gameOptions = null;
        saveSettings();
      });
    }
    if (action === "set-voice") element.addEventListener("change", (event) => changeVoice("voice", event.target.value));
    if (action === "set-rate") element.addEventListener("change", (event) => changeVoice("rate", Number(event.target.value)));
    if (action === "set-pitch") element.addEventListener("change", (event) => changeVoice("pitch", Number(event.target.value)));
    if (action === "refresh-app") element.addEventListener("click", refreshApp);
    if (action === "try-voice") element.addEventListener("click", tryVoice);
    if (action === "set-sound") {
      element.addEventListener("change", (event) => {
        state.settings.sound = event.target.checked;
        setSoundEnabled(state.settings.sound);
        saveSettings();
      });
    }
    if (action === "set-category") {
      element.addEventListener("change", () => {
        const checked = [...app.querySelectorAll('[data-action="set-category"]:checked')].map((input) => input.value);
        if (!checked.length) {
          element.checked = true;
          showToast("至少保留一个分类");
          return;
        }
        state.settings.categories = checked;
        saveSettings();
      });
    }
    if (action === "reset-categories") {
      element.addEventListener("click", () => {
        state.settings.categories = [...defaultCategories];
        saveSettings();
        render();
      });
    }
    if (action === "open-phrases") {
      element.addEventListener("click", () => {
        state.screen = "phrases";
        render();
      });
    }
    if (action === "open-phrase-group") {
      element.addEventListener("click", () => {
        state.selectedPhraseGroupKey = element.dataset.phraseGroupKey;
        state.screen = "phrase-group";
        render();
      });
    }
    if (action === "back-to-phrases") {
      element.addEventListener("click", () => {
        state.screen = "phrases";
        render();
      });
    }
    if (action === "speak-phrase") element.addEventListener("click", () => speakTeddy(element.dataset.phrase));
    if (action === "open-garden") {
      element.addEventListener("click", () => {
        state.screen = "garden";
        state.feedback = "";
        state.feedbackTone = "";
        render();
      });
    }
    if (action === "next-step") element.addEventListener("click", nextStep);
    if (action === "jump-step") {
      element.addEventListener("click", () => jumpToStep(Number(element.dataset.stepIndex) || 0));
    }
    if (action === "speak-hello") {
      element.addEventListener("click", () => speakTeddy("Hello! I'm Teddy! Are you ready?"));
    }
    if (action === "speak-line") {
      element.addEventListener("click", () => speakTeddy(element.dataset.line || "Good job!"));
    }
    if (action === "speak-word") {
      element.addEventListener("click", () => {
        const word = wordBank.find((item) => item.id === element.dataset.wordId);
        if (word) speakTeddy(word.en);
      });
    }
    if (action === "game-pick") element.addEventListener("click", () => handleGamePick(element.dataset.wordId));
    if (action === "pretend-record") element.addEventListener("click", pretendRecord);
    if (action === "finish-day") element.addEventListener("click", finishDay);
    if (action === "toggle-parent") {
      element.addEventListener("click", () => {
        state.parentOpen = !state.parentOpen;
        render();
      });
    }
    if (action === "new-en") element.addEventListener("input", (event) => updateForm("en", event.target.value));
    if (action === "new-emoji") element.addEventListener("input", (event) => updateForm("emoji", event.target.value || "✨"));
    if (action === "new-color") element.addEventListener("input", (event) => updateForm("color", event.target.value || "#ff7b54"));
    if (action === "new-category") element.addEventListener("change", (event) => updateForm("categoryKey", event.target.value));
    if (action === "add-word") element.addEventListener("click", addCustomWord);
    if (action === "export-custom") element.addEventListener("click", exportCustomWords);
    if (action === "clear-custom") element.addEventListener("click", clearCustomWords);
  });
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("`", "&#96;");
}

function init() {
  setSoundEnabled(state.settings.sound);
  setVoiceStyle({ voice: state.settings.voice, rate: state.settings.rate, pitch: state.settings.pitch });
  // 浏览器会晚一点才给出音色列表
  onVoicesChanged(() => state.parentOpen && render());
  refreshWordBank();
  render();
  showRefreshResult();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js?v=20260912-1").catch(() => {});
  }
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  render();
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  showToast("宝宝英语已经安装到桌面啦");
  render();
});

init();
