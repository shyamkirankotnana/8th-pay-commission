import gsap from "gsap";
import { money, pct, signedMoney } from "@/format.js";
import { count, clearCount, pop, prefersReduced } from "@/fx.js";

const MAX_COINS = 12;
const $ = (id) => document.getElementById(id);

function quipFor(i, r) {
  if (!r) return "Insert basic pay to play.";
  if (r.diffMonthly < 0) return "Plot twist: this combo pays less. Try a bigger fitment factor.";
  if (r.diffPct < 10) return "Small coins. Chai upgrade, not a car upgrade.";
  if (r.diffPct < 25) return "Decent level up. The EMI just got a little lighter.";
  if (r.diffPct < 45) return "Solid power-up. Somebody is ordering the paneer.";
  if (r.diffPct < 70) return "Combo bonus! Time to plan that family trip.";
  return "Jackpot mode. Let's wait for the notification before buying the SUV.";
}

function setCoins(container, n, play) {
  const live = Array.from(container.querySelectorAll(".coin:not(.leaving)"));
  if (n > live.length) {
    const fresh = [];
    for (let k = live.length; k < n; k++) {
      const c = document.createElement("span");
      c.className = "coin";
      container.appendChild(c);
      fresh.push(c);
    }
    if (play) gsap.from(fresh, { y: -70, opacity: 0, duration: 0.45, stagger: 0.04, ease: "bounce.out" });
  } else if (n < live.length) {
    const extra = live.slice(n);
    if (!play) { extra.forEach((c) => c.remove()); return; }
    extra.forEach((c) => c.classList.add("leaving"));
    gsap.to(extra.reverse(), {
      y: -40, opacity: 0, duration: 0.22, stagger: 0.03, ease: "power1.in",
      onComplete: () => extra.forEach((c) => c.remove())
    });
  }
}

export function createResultView() {
  const card = $("results-section"), bar = $("result-bar"),
    sticker = $("raise-sticker"), amt = $("raise-amt"), pctEl = $("raise-pct"), quip = $("quip"),
    coinsOld = $("coins-old"), coinsNew = $("coins-new"),
    oldVal = $("tower-old-val"), newVal = $("tower-new-val"),
    barInc = $("bar-inc"), barArr = $("bar-arr"),
    hud = $("hud"), hudInc = $("hud-inc"), hudArr = $("hud-arr"),
    srSummary = $("sr-summary"),
    storyOld = $("story-old"), storyFactor = $("story-factor"), storyNew = $("story-new");

  bar.addEventListener("click", () => {
    const open = card.classList.toggle("open");
    bar.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && card.classList.contains("open")) {
      card.classList.remove("open");
      bar.setAttribute("aria-expanded", "false");
    }
  });

  const play = document.getElementById("play");
  new IntersectionObserver(([entry]) => {
    hud.classList.toggle("show", !entry.isIntersecting);
  }, { threshold: 0.05 }).observe(play);

  let srTimer;

  return function update({ i, r, play: animateIt }) {
    quip.textContent = quipFor(i, r);
    sticker.classList.toggle("empty", !r);
    sticker.classList.toggle("down", !!r && r.diffMonthly < 0);

    if (!r) {
      clearCount(amt);
      pctEl.textContent = "";
      [oldVal, newVal].forEach((el) => { el.textContent = "\u2014"; });
      barInc.textContent = barArr.textContent = hudInc.textContent = hudArr.textContent = "\u2014";
      setCoins(coinsOld, 0, animateIt);
      setCoins(coinsNew, 0, animateIt);
      return;
    }

    count(amt, r.diffMonthly, signedMoney, animateIt);
    pctEl.textContent = pct(r.diffPct);
    if (animateIt) pop(sticker, -2);

    const oldTotal = r.currentGross.total, newTotal = r.newGross.total;
    const top = Math.max(oldTotal, newTotal, 1);
    const coinsFor = (v) => (v > 0 ? Math.max(1, Math.round((v / top) * MAX_COINS)) : 0);
    setCoins(coinsOld, coinsFor(oldTotal), animateIt);
    setCoins(coinsNew, coinsFor(newTotal), animateIt);
    count(oldVal, oldTotal, money, animateIt);
    count(newVal, newTotal, money, animateIt);

    const inc = signedMoney(r.diffMonthly) + "/mo";
    barInc.textContent = inc;
    hudInc.textContent = inc;
    barArr.textContent = hudArr.textContent = money(r.arrears.total);
    if (animateIt && !prefersReduced()) {
      card.classList.remove("bump");
      void card.offsetWidth;
      card.classList.add("bump");
    }

    storyOld.textContent = money(i.basic);
    storyFactor.textContent = "\u00D7" + i.factor.toFixed(2);
    storyNew.textContent = money(r.newBasic);

    clearTimeout(srTimer);
    srTimer = setTimeout(() => {
      srSummary.textContent = "Monthly increase " + money(r.diffMonthly) + ", total arrears " + money(r.arrears.total) + ".";
    }, 600);
  };
}
