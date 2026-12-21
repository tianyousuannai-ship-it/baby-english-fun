// 人工校对过的图标，优先级高于 word-icons.js / extra-word-icons.js。
// 没有合适 emoji 的词用下面的小 SVG，字母和 11-20 直接显示字符。

import { drawnIcons } from "./drawn-icons.js?v=20261221-4";

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true">${body}</svg>`;

const glyph = (text, color) =>
  svg(`<text x="50" y="69" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="56" fill="${color}">${text}</text>`);

const WOOD = "#b9773f";
const WOOD_DARK = "#8f5628";

const drawn = {
  table: svg(`<path d="M18 42v44M82 42v44" stroke="${WOOD_DARK}" stroke-width="8" stroke-linecap="round"/><rect x="6" y="32" width="88" height="13" rx="5" fill="${WOOD}"/>`),
  desk: svg(`<path d="M14 42v44M86 42v44" stroke="${WOOD_DARK}" stroke-width="7" stroke-linecap="round"/><rect x="54" y="44" width="32" height="30" fill="#d79a5e"/><path d="M54 59h32" stroke="${WOOD_DARK}" stroke-width="3"/><circle cx="70" cy="52" r="2.5" fill="#5b3415"/><circle cx="70" cy="67" r="2.5" fill="#5b3415"/><rect x="6" y="33" width="88" height="11" rx="4" fill="${WOOD}"/><rect x="18" y="25" width="26" height="8" rx="2" fill="#4c8fe0"/>`),
  stool: svg(`<path d="M34 42l-10 46M66 42l10 46M29 68h42" stroke="${WOOD_DARK}" stroke-width="7" stroke-linecap="round"/><rect x="22" y="30" width="56" height="14" rx="7" fill="${WOOD}"/>`),
  bench: svg(`<path d="M20 26v62M80 26v62" stroke="#59636e" stroke-width="6" stroke-linecap="round"/><rect x="8" y="28" width="84" height="10" rx="4" fill="${WOOD}"/><rect x="8" y="42" width="84" height="10" rx="4" fill="${WOOD}"/><rect x="4" y="60" width="92" height="11" rx="4" fill="#d79a5e"/>`),
  shelf: svg(`<rect x="14" y="8" width="72" height="84" rx="4" fill="${WOOD_DARK}"/><path d="M20 14h60v20H20zM20 40h60v20H20zM20 66h60v20H20z" fill="#f3dcc0"/><rect x="26" y="18" width="8" height="16" fill="#e4574f"/><rect x="36" y="20" width="8" height="14" fill="#4c8fe0"/><circle cx="64" cy="52" r="8" fill="#f2b134"/><rect x="26" y="72" width="22" height="14" fill="#57a86b"/>`),
  drawer: svg(`<rect x="12" y="16" width="76" height="68" rx="5" fill="${WOOD}"/><path d="M18 22h64v16H18zM18 62h64v16H18z" fill="#d79a5e"/><path d="M10 42h80v18H10z" fill="#e8b57e" stroke="${WOOD_DARK}" stroke-width="3"/><circle cx="50" cy="30" r="3.5" fill="#5b3415"/><circle cx="50" cy="51" r="4" fill="#5b3415"/><circle cx="50" cy="70" r="3.5" fill="#5b3415"/>`),
  pillow: svg(`<path d="M10 28q40 10 80 0q-8 22 0 46q-40-10-80 0q8-24 0-46z" fill="#cfe3fb" stroke="#7ea9dc" stroke-width="4" stroke-linejoin="round"/><path d="M28 42q10 4 20 3" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`),
  blanket: svg(`<rect x="12" y="20" width="76" height="60" rx="8" fill="#f08a7b"/><path d="M12 38h76M12 62h76M34 20v60M66 20v60" stroke="#fbd3a8" stroke-width="6"/><path d="M16 80v8M28 80v8M40 80v8M52 80v8M64 80v8M76 80v8" stroke="#d96857" stroke-width="4" stroke-linecap="round"/>`),
  sheet: svg(`<rect x="10" y="22" width="80" height="58" rx="6" fill="#eef4fb" stroke="#9db7d3" stroke-width="4"/><path d="M90 52L62 80h22q6 0 6-6z" fill="#c6d8ea"/>`),
  towel: svg(`<path d="M8 18h84" stroke="#8b98a5" stroke-width="6" stroke-linecap="round"/><path d="M24 16h52v68H24z" fill="#5fb8c9"/><path d="M24 62h52M24 71h52" stroke="#fff" stroke-width="4"/>`),
  curtain: svg(`<rect x="24" y="16" width="52" height="66" fill="#bfe4fa"/><path d="M14 16h30q-2 36-22 70h-8zM86 16H56q2 36 22 70h8z" fill="#e4685f"/><path d="M6 14h88" stroke="${WOOD_DARK}" stroke-width="7" stroke-linecap="round"/>`),
  rug: svg(`<ellipse cx="50" cy="54" rx="44" ry="25" fill="#c8553d"/><ellipse cx="50" cy="54" rx="33" ry="17" fill="#f2c078"/><ellipse cx="50" cy="54" rx="20" ry="9" fill="#588b8b"/>`),
  fence: svg(`<path d="M6 46h88M6 68h88" stroke="${WOOD_DARK}" stroke-width="8"/><path d="M12 88V34l8-12 8 12v54zM42 88V34l8-12 8 12v54zM72 88V34l8-12 8 12v54z" fill="#d79a5e" stroke="${WOOD_DARK}" stroke-width="2"/>`),
  river: svg(`<rect x="4" y="14" width="92" height="74" rx="10" fill="#8fcf7a"/><path d="M42 14q-22 20 6 36t-14 38h34q22-22-6-38t2-36z" fill="#4aa8e8"/><path d="M50 26q-6 8 2 14M56 62q4 8-4 16" stroke="#d6effd" stroke-width="4" stroke-linecap="round" fill="none"/>`),
  lake: svg(`<rect x="4" y="14" width="92" height="74" rx="10" fill="#8fcf7a"/><ellipse cx="50" cy="56" rx="38" ry="22" fill="#4aa8e8"/><path d="M28 52q7-5 14 0t14 0M44 65q7-5 14 0t14 0" stroke="#d6effd" stroke-width="4" stroke-linecap="round" fill="none"/>`),
  tofu: svg(`<path d="M14 40l36-14 36 14-36 15z" fill="#fffdf4" stroke="#d8cba6" stroke-width="3" stroke-linejoin="round"/><path d="M14 40v26l36 17V55zM86 40v26L50 83V55z" fill="#f6edd3" stroke="#d8cba6" stroke-width="3" stroke-linejoin="round"/>`),
  belt: svg(`<rect x="4" y="40" width="92" height="20" rx="5" fill="#8a5429"/><rect x="34" y="32" width="28" height="36" rx="5" fill="none" stroke="#e5b43c" stroke-width="7"/><path d="M48 50h16" stroke="#e5b43c" stroke-width="5"/><circle cx="74" cy="50" r="2.5" fill="#3f240f"/><circle cx="84" cy="50" r="2.5" fill="#3f240f"/>`),
  pajamas: svg(`<path d="M32 8l-20 12 7 17 9-4v22h44V33l9 4 7-17L68 8q-18 10-36 0z" fill="#8fb4f0"/><path d="M28 59h44v35H54V72h-8v22H28z" fill="#8fb4f0"/><path d="M50 16v37" stroke="#fff" stroke-width="3"/><g fill="#fff3a8"><circle cx="38" cy="26" r="3"/><circle cx="62" cy="26" r="3"/><circle cx="38" cy="44" r="3"/><circle cx="62" cy="44" r="3"/><circle cx="37" cy="68" r="3"/><circle cx="63" cy="68" r="3"/><circle cx="37" cy="84" r="3"/><circle cx="63" cy="84" r="3"/></g>`),
  dragonfly: svg(`<g fill="#a9dcf2" stroke="#5aa6c8" stroke-width="2"><ellipse cx="27" cy="33" rx="24" ry="8" transform="rotate(12 27 33)"/><ellipse cx="73" cy="33" rx="24" ry="8" transform="rotate(-12 73 33)"/><ellipse cx="29" cy="50" rx="21" ry="7" transform="rotate(-14 29 50)"/><ellipse cx="71" cy="50" rx="21" ry="7" transform="rotate(14 71 50)"/></g><path d="M50 32v58" stroke="#2f8f6b" stroke-width="7" stroke-linecap="round"/><ellipse cx="50" cy="38" rx="7" ry="12" fill="#3aa57c"/><circle cx="44" cy="20" r="7" fill="#d9534a"/><circle cx="56" cy="20" r="7" fill="#d9534a"/>`),
  seahorse: svg(`<path d="M52 26q20 10 14 30t-18 24q-4 12 8 12 9-1 7-9" fill="none" stroke="#f2a23a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 40l14 6-9 12z" fill="#f7c873"/><circle cx="48" cy="22" r="13" fill="#f2a23a"/><path d="M40 26l-20 6" stroke="#f2a23a" stroke-width="8" stroke-linecap="round"/><path d="M46 10l4-7 4 6 7-3-1 8" fill="#e07f1f"/><circle cx="46" cy="20" r="3" fill="#3b2410"/>`),
  eel: svg(`<path d="M18 30q26-16 32 8t-10 26q-6 22 44 12" fill="none" stroke="#5b7f5a" stroke-width="13" stroke-linecap="round"/><circle cx="18" cy="28" r="2.8" fill="#fff"/><path d="M11 36h9" stroke="#2e452e" stroke-width="2.5" stroke-linecap="round"/>`),
};

const wordFixes = {
  water: "💧", moon: "🌙", cake: "🍰", coffee: "☕", cocoa: "🍫", tea: "🍵", juice: "🧃", smoothie: "🍹",
  ball: "⚽", toy: "🪀", pond: drawn.lake, calf: "🐮", barnyard: "🏡", robin: "🐤", clam: "🦪",
  flower: "🌸", shirt: "👕", bag: "👜", board: "⬛", drink: "🥤", meteor: "🌠", orbit: "🛰️",
  knee: "🧎", aunt: "👱‍♀️", uncle: "🧔", cousin: "👫", spinach: "🍃", buffalo: "🐃",
  // 正餐
  breakfast: "🍳", lunch: "🍱", rice: "🍚", noodles: "🍜", bread: "🍞", egg: "🥚", salad: "🥗",
  sandwich: "🥪", dumpling: "🥟", pancake: "🥞", pizza: "🍕", beef: "🥩", porridge: "🥣",
  // 日常用品
  umbrella: "☂️", tissue: "🧻", bottle: "🍼", lunchbox: "🍱", key: "🔑", phone: "📱", box: "📦", wallet: "👛",
  // 身边的人
  doctor: "🧑‍⚕️", nurse: "👩‍⚕️", dentist: "🦷", cook: "🧑‍🍳", driver: "🚗", farmer: "🧑‍🌾",
  "police officer": "👮", firefighter: "🧑‍🚒", "mail carrier": "📬", builder: "👷", singer: "🧑‍🎤",
  dancer: "💃", artist: "🧑‍🎨", neighbor: "🏘️", classmate: "🧑‍🎓",
  // 音乐
  song: "🎶", piano: "🎹", guitar: "🎸", violin: "🎻", trumpet: "🎺", flute: "🪈", bell: "🔔",
  microphone: "🎤", note: "🎼", rhythm: "🪘", band: "🎷",
  knife: "🔪",
  ...drawn,
  ...drawnIcons,
  carpet: drawn.rug,
  dresser: drawn.drawer,
};

const categoryFixes = { "weather:cool": "🍃", "movement-more:watch": "📺", "movement-more:show": "🖐️" };

const glyphColors = ["#e4574f", "#2f80d0", "#2f9a5f", "#d9822b", "#8a5cc7"];
"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((letter, index) => {
  categoryFixes[`letters:${letter}`] = glyph(letter + letter.toLowerCase(), glyphColors[index % glyphColors.length]);
});
["eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"].forEach(
  (word, index) => {
    categoryFixes[`numbers:${word}`] = glyph(String(index + 11), glyphColors[index % glyphColors.length]);
  }
);

export function fixedIconFor(word, categoryKey) {
  return categoryFixes[`${categoryKey}:${word}`] || (Object.hasOwn(wordFixes, word) ? wordFixes[word] : "");
}
