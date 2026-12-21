// 旧词复习。learned[en] = { box, due, miss }：
// box 是熟练度，due 是第几个学习日再出现，miss 是答错次数。
const GAPS = [1, 2, 4, 7, 15, 30];

// 老用户没有复习记录时，把以前学过的词补进来。
export function learnedFromPlan(dailyPlan, day) {
  const learned = {};
  dailyPlan.slice(0, Math.max(0, day - 1)).forEach((entry, index) => {
    entry.words.forEach((en) => {
      learned[en] = { box: 0, due: index + 2, miss: 0 };
    });
  });
  return learned;
}

// 每天最多 limit 个：先给 1 个答错过的词，再给最近学、还没复习过的词，最后是到期的熟词。
export function pickReview(learned, day, exclude = [], limit = 4) {
  const due = Object.entries(learned)
    .filter(([en, item]) => item.due <= day && !exclude.includes(en))
    .map(([en, item]) => ({ en, ...item }));
  const missed = due.filter((item) => item.box === 0 && item.miss > 0).sort((a, b) => b.miss - a.miss || a.due - b.due);
  const fresh = due.filter((item) => item.box === 0 && item.miss === 0).sort((a, b) => b.due - a.due);
  const known = due.filter((item) => item.box > 0).sort((a, b) => a.due - b.due);
  return [...missed.slice(0, 1), ...fresh, ...missed.slice(1), ...known].slice(0, limit).map((item) => item.en);
}

// results[en] 表示是否第一次就答对。
export function updateLearned(learned, results, day) {
  const next = { ...learned };
  Object.entries(results).forEach(([en, firstTry]) => {
    const old = next[en];
    if (!firstTry) next[en] = { box: 0, due: day + 1, miss: (old?.miss || 0) + 1 };
    else {
      const box = old ? Math.min(old.box + 1, GAPS.length - 1) : 0;
      next[en] = { box, due: day + GAPS[box], miss: old?.miss || 0 };
    }
  });
  return next;
}
