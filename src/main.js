import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/controls.css";
import "@/styles/game.css";
import "@/styles/content.css";

import { renderLevels } from "@/levels.js";
import { renderMeter } from "@/meter.js";
import { initCalculator } from "@/calculator.js";
import { createResultView } from "@/result-view.js";
import { createTreasure } from "@/treasure.js";
import { createAchievements } from "@/achievements.js";
import { arcadeKeys, prefersReduced } from "@/fx.js";
import { initMotion } from "@/motion.js";
import { maybeSelfTest } from "@/selftest.js";

const A = window.ASSUMPTIONS;
const C = window.CALC;

renderLevels(document.getElementById("level-grid"));
renderMeter(A.fitmentPresets, document.getElementById("factor-presets"), document.getElementById("meter-ticks"));

const updateResult = createResultView();
const updateTreasure = createTreasure();
const achievements = createAchievements(A.fitmentPresets);

const calculator = initCalculator({
  A,
  C,
  onRender(state) {
    updateResult(state);
    updateTreasure(state);
    achievements.onRender(state);
  },
  onAction: achievements.onAction
});

arcadeKeys();
calculator.boot();
maybeSelfTest(A, C);
initMotion(prefersReduced());
