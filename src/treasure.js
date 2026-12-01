import gsap from "gsap";
import { money, monthLabel } from "@/format.js";
import { count, clearCount, prefersReduced } from "@/fx.js";

const $ = (id) => document.getElementById(id);
const WINDOW_Y = 112;
const WINDOW_H = 66;

function barClass(row) {
  if (Number(row.month.slice(0, 4)) >= 2027) return "d27";
  return row.daPct === 60 ? "d60" : "d63";
}

export function createTreasure() {
  const section = $("treasure"), timeline = $("timeline"), years = $("timeline-years"),
    gold = [$("chest-gold"), $("chest-gold-base")], lid = $("chest-lid"),
    total = $("chest-total"), sub = $("chest-sub"), payday = $("payday");

  let inView = false;
  let pending = null;

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && pending) {
      total._shown = 0;
      fillChest(0, false);
      draw(pending, true);
      pending = null;
    }
  }, { threshold: 0.15 }).observe(section);

  function fillChest(frac, play) {
    const h = WINDOW_H * Math.min(1, Math.max(0, frac));
    const attrs = { y: WINDOW_Y + WINDOW_H - h, height: h };
    if (play) {
      gsap.to(gold, { attr: attrs, duration: 1.1, ease: "power2.out" });
      gsap.fromTo(lid, { rotation: 0 }, { rotation: -16, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "0% 100%" });
    } else {
      gsap.set(gold, { attr: attrs });
    }
  }

  function draw({ i, r, scen }, play) {
    const animateIt = play && !prefersReduced();
    payday.textContent = "Payday: " + monthLabel(i.implementationMonth);

    if (!r) {
      timeline.innerHTML = '<p class="tl-empty">Enter a basic pay to fill the chest.</p>';
      years.innerHTML = "";
      clearCount(total);
      sub.textContent = "";
      fillChest(0, false);
      return;
    }

    const rows = r.arrears.months;
    if (!rows.length) {
      timeline.innerHTML = '<p class="tl-empty">Implementation is on or before the effective date, so no arrears.</p>';
      years.innerHTML = "";
    } else {
      const peak = Math.max(...rows.map((m) => m.arrear), 1);
      timeline.innerHTML = rows.map((m) =>
        '<i class="tl-bar ' + barClass(m) + '" style="height:' + Math.max(2, (m.arrear / peak) * 100) +
        '%" title="' + monthLabel(m.month) + ": " + money(m.arrear) + '"></i>'
      ).join("");
      years.innerHTML = rows.map((m, idx) => (m.month.endsWith("-01") || idx === 0)
        ? '<span style="left:' + (idx / rows.length) * 100 + '%">' + m.month.slice(0, 4) + "</span>"
        : "").join("");
      if (animateIt) {
        gsap.fromTo(timeline.children, { scaleY: 0 }, {
          scaleY: 1, duration: 0.45, ease: "back.out(2)", stagger: { amount: 1 }
        });
      }
    }

    count(total, r.arrears.total, money, animateIt, 1300);

    const best = Math.max(r.arrears.total, ...scen.map((s) => s.totalArrears), 1);
    const bestFactor = Math.max(...scen.map((s) => s.factor));
    const frac = r.arrears.total / best;
    fillChest(frac, animateIt);
    sub.textContent = rows.length + " monthly drops \u00B7 chest " + Math.round(frac * 100) +
      "% full vs the biggest preset (\u00D7" + bestFactor.toFixed(2) + ")";
  }

  return function update(state) {
    if (state.play && !inView) {
      draw(state, false);
      pending = state;
      return;
    }
    pending = state.cause === "init" ? state : null;
    draw(state, state.play && inView);
  };
}
