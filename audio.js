// 语音朗读和音效。音效用 WebAudio 现场合成，不需要下载文件。

const synth = window.speechSynthesis;
let token = 0;
let current = null; // 保留引用，避免 Chrome 提前回收导致 onend 不触发

// 同样是英语，各设备自带的声音差别很大，没有指定时优先挑自然的。
const preferred = [/(jenny|aria|ava|emma).*natural/i, /natural/i, /samantha|ava|allison/i, /google us english/i, /zira/i];
const style = { voice: "", rate: 0.82, pitch: 1.1 };

export function setVoiceStyle(next) {
  Object.assign(style, next);
}

export function listVoices() {
  return (synth?.getVoices() || []).filter((voice) => /^en([-_]|$)/i.test(voice.lang));
}

export function onVoicesChanged(callback) {
  synth?.addEventListener?.("voiceschanged", callback);
}

export function pickVoice(localOnly = false) {
  const english = listVoices().filter((voice) => !localOnly || voice.localService);
  const chosen = english.find((voice) => voice.voiceURI === style.voice);
  if (chosen) return chosen;
  const american = english.filter((voice) => /^en[-_]us/i.test(voice.lang));
  const pool = american.length ? american : english;
  for (const pattern of preferred) {
    const match = pool.find((voice) => pattern.test(voice.name));
    if (match) return match;
  }
  return pool[0] || null;
}

export function stopSpeaking() {
  token += 1;
  current = null;
  synth?.cancel();
}

// 念完后调用 onDone；设备没有语音或没有回调时按字数估时，不会卡住。
export function speak(text, onDone) {
  if (!text) return;
  stopSpeaking();
  const mine = token;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    if (mine === token) onDone?.();
  };
  const first = pickVoice();
  const timer = window.setTimeout(finish, first ? 2500 + (text.length * 110) / style.rate : 700 + text.length * 40);
  if (!synth) return;

  const say = (voice) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || "en-US";
    if (voice) utterance.voice = voice;
    utterance.rate = style.rate;
    utterance.pitch = style.pitch;
    utterance.onend = finish;
    utterance.onerror = (event) => {
      if (mine !== token || ["interrupted", "canceled"].includes(event.error)) return;
      // 联网音色连不上时，换成本机音色再念一次
      const backup = voice && !voice.localService ? pickVoice(true) : null;
      if (backup) say(backup);
    };
    current = utterance;
    synth.speak(utterance);
  };
  say(first);
}

let context = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
}

function tone(frequency, delay, duration, { type = "sine", volume = 0.14 } = {}) {
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function play(notes) {
  if (!enabled) return;
  try {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === "suspended") context.resume();
    notes.forEach((note) => tone(...note));
  } catch {
    // 没有音效也不影响学习
  }
}

const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];

export const sounds = {
  correct: () => play([[659.25, 0, 0.16], [987.77, 0.12, 0.3]]),
  wrong: () => play([[329.63, 0, 0.16, { volume: 0.08 }], [293.66, 0.14, 0.22, { volume: 0.08 }]]),
  win: () => play([[523.25, 0, 0.16], [659.25, 0.13, 0.16], [783.99, 0.26, 0.16], [1046.5, 0.39, 0.5]]),
  clap: () => play([[180, 0, 0.07, { type: "square", volume: 0.07 }], [180, 0.28, 0.07, { type: "square", volume: 0.07 }]]),
  // 返回前奏时长（毫秒）
  tune(degrees) {
    play(degrees.map((degree, index) => [SCALE[degree], index * 0.26, 0.32, { type: "triangle", volume: 0.12 }]));
    return enabled ? degrees.length * 260 + 250 : 0;
  },
};
