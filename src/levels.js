import { money, shortPay } from "@/format.js";

// Entry pay (first cell) of each level in the 7th CPC pay matrix.
const LEVELS = [
  { level: 1, pay: 18000, name: "Rookie" },
  { level: 2, pay: 19900, name: "Sidekick" },
  { level: 3, pay: 21700, name: "Scout" },
  { level: 4, pay: 25500, name: "Ranger" },
  { level: 5, pay: 29200, name: "Striker" },
  { level: 6, pay: 35400, name: "Pro" },
  { level: 7, pay: 44900, name: "Ace" },
  { level: 8, pay: 47600, name: "Ace Plus" },
  { level: 9, pay: 53100, name: "Captain" },
  { level: 10, pay: 56100, name: "Officer" },
  { level: 11, pay: 67700, name: "Elite" },
  { level: 12, pay: 78800, name: "Commander" },
  { level: 13, pay: 123100, name: "Hero" },
  { level: 14, pay: 144200, name: "Legend" },
  { level: 15, pay: 182200, name: "Mythic" },
  { level: 16, pay: 205400, name: "Titan" },
  { level: 17, pay: 225000, name: "Boss" },
  { level: 18, pay: 250000, name: "Final Boss" }
];

export function levelInfo(level) {
  return LEVELS.find((l) => String(l.level) === String(level)) || null;
}

export function renderLevels(container) {
  const skip =
    '<label class="lvl-card skip"><input type="radio" name="level" value="" aria-label="No level selected" checked>' +
    '<span class="lvl-face"><span class="lvl-lv">LV</span><span class="lvl-num">?</span><span class="lvl-pay">Skip</span></span></label>';
  container.innerHTML = skip + LEVELS.map((l) =>
    '<label class="lvl-card"><input type="radio" name="level" value="' + l.level + '" aria-label="Level ' + l.level +
    ", " + l.name + ", entry pay " + money(l.pay) + '">' +
    '<span class="lvl-face"><span class="lvl-lv">LV</span><span class="lvl-num">' + l.level +
    '</span><span class="lvl-pay">' + shortPay(l.pay) + '</span></span><span class="p1-badge">P1</span></label>'
  ).join("");
}

export const LEVEL_HINT = "Optional. Tap your level card; it is saved in your share link and never changes your basic on its own.";

export function levelNote(level, basic) {
  const info = levelInfo(level);
  if (!info) return LEVEL_HINT;
  const head = "<b>Level " + info.level + " &middot; " + info.name + "</b> selected. Entry pay is " + money(info.pay) + ".";
  if (basic === info.pay) return head;
  return head + ' <button type="button" class="key key-mini" data-load-pay="' + info.pay + '">Use ' + money(info.pay) + "</button>";
}
