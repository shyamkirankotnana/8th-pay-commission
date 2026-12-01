import { confettiFrom, stampSlam, toast } from "@/fx.js";

const STAMPS = [
  { id: "ready", stamp: "Player ready", name: "Player ready", desc: "Changed your first setting" },
  { id: "level", stamp: "Level picked", name: "Level picked", desc: "Picked a pay level card" },
  { id: "hunter", stamp: "Scenario hunter", name: "Scenario hunter", desc: "Tried 3 fitment presets" },
  { id: "fullset", stamp: "Full set", name: "Full set", desc: "Tried all 7 presets" },
  { id: "tycoon", stamp: "Lakhpati chest", name: "Lakhpati chest", desc: "Arrears above \u20B910 lakh" },
  { id: "share", stamp: "Spread the word", name: "Spread the word", desc: "Copied a result or link" }
];

export function createAchievements(presets) {
  const grid = document.getElementById("stamp-grid");
  const counter = document.getElementById("stamp-count");
  const chip = document.getElementById("stamp-chip");
  const won = new Set();
  const tried = new Set();

  grid.innerHTML = STAMPS.map((s) =>
    '<li class="locked" data-stamp="' + s.id + '"><span class="stamp">' + s.stamp + "</span>" +
    "<span>" + s.desc + '<br><small class="stamp-progress"></small></span></li>'
  ).join("");

  function progress() {
    grid.querySelector('[data-stamp="hunter"] .stamp-progress').textContent = Math.min(tried.size, 3) + "/3 tried";
    grid.querySelector('[data-stamp="fullset"] .stamp-progress').textContent = tried.size + "/" + presets.length + " tried";
  }

  function unlock(id) {
    if (won.has(id)) return;
    won.add(id);
    const s = STAMPS.find((x) => x.id === id);
    const li = grid.querySelector('[data-stamp="' + id + '"]');
    li.classList.remove("locked");
    stampSlam(li.querySelector(".stamp"), li.matches(":nth-child(even)") ? 7 : -8);
    counter.textContent = won.size + "/" + STAMPS.length;
    toast("Stamp unlocked: " + s.name, s.desc, s.stamp);
    confettiFrom(chip, 22);
  }

  counter.textContent = "0/" + STAMPS.length;
  progress();

  return {
    onRender({ i, r, cause }) {
      const preset = presets.find((p) => Math.abs(p - i.factor) < 1e-6);
      if (preset !== undefined) tried.add(preset);
      progress();
      if (cause === "init" || cause === "reset") return;
      unlock("ready");
      if (cause === "level" && i.level) unlock("level");
      if (tried.size >= 3) unlock("hunter");
      if (tried.size >= presets.length) unlock("fullset");
      if (r && r.arrears.total >= 1000000) unlock("tycoon");
    },
    onAction(type) {
      if (type === "copy" || type === "share") unlock("share");
    }
  };
}
