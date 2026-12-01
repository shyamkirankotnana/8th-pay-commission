import { animate, utils } from "animejs";

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

export function prefersReduced() { return motionQuery.matches; }

export function count(el, to, fmt, play = true, duration = 650) {
  if (el._anim) el._anim.pause();
  const from = typeof el._shown === "number" ? el._shown : to;
  el._shown = to;
  if (!play || prefersReduced() || from === to) {
    el.textContent = fmt(to);
    return;
  }
  const o = { v: from };
  el._anim = animate(o, {
    v: to,
    duration,
    ease: "outExpo",
    onUpdate: () => { el._shown = o.v; el.textContent = fmt(o.v); },
    onComplete: () => { el._shown = to; el.textContent = fmt(to); }
  });
}

export function clearCount(el) {
  if (el._anim) el._anim.pause();
  el._shown = undefined;
  el.textContent = "\u2014";
}

export function pop(el, rotate = 0) {
  if (prefersReduced()) return;
  animate(el, {
    scale: [0.82, 1],
    rotate: [rotate - 5 + "deg", rotate + "deg"],
    duration: 700,
    ease: "outElastic(1, .55)"
  });
}

export function stampSlam(el, rotate = -8) {
  if (prefersReduced()) return;
  animate(el, {
    scale: [2.6, 1],
    rotate: [rotate - 22 + "deg", rotate + "deg"],
    opacity: [0, 1],
    duration: 520,
    ease: "outBack(1.6)"
  });
}

export function arcadeKeys() {
  const release = (k) => {
    if (!k.classList.contains("is-pressed")) return;
    k.classList.remove("is-pressed");
    if (prefersReduced()) { k.style.transform = ""; return; }
    animate(k, { scale: 1, duration: 650, ease: "outElastic(1, .45)" });
  };
  document.addEventListener("pointerdown", (e) => {
    const k = e.target.closest(".key");
    if (!k) return;
    k.classList.add("is-pressed");
    if (prefersReduced()) return;
    animate(k, { scale: 0.94, duration: 90, ease: "outQuad" });
    const up = () => {
      release(k);
      k.removeEventListener("pointerup", up);
      k.removeEventListener("pointerleave", up);
      k.removeEventListener("pointercancel", up);
    };
    k.addEventListener("pointerup", up);
    k.addEventListener("pointerleave", up);
    k.addEventListener("pointercancel", up);
  });
}

const CONFETTI_COLORS = ["#FF3D81", "#FF7A1A", "#FFC93C", "#00C9A7", "#3FA9F5", "#FFF3DC"];

export function confettiFrom(el, amount = 26) {
  if (prefersReduced()) return;
  const layer = document.getElementById("confetti-layer");
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  for (let n = 0; n < amount; n++) {
    const bit = document.createElement("i");
    bit.className = "confetto";
    bit.style.left = x + "px";
    bit.style.top = y + "px";
    bit.style.background = CONFETTI_COLORS[n % CONFETTI_COLORS.length];
    layer.appendChild(bit);
    animate(bit, {
      x: utils.random(-180, 180),
      y: [
        { to: utils.random(-220, -80), duration: 420, ease: "outQuad" },
        { to: utils.random(140, 300), duration: 900, ease: "inQuad" }
      ],
      rotate: utils.random(-540, 540),
      opacity: [{ to: 1, duration: 900 }, { to: 0, duration: 420 }],
      ease: "linear",
      onComplete: () => bit.remove()
    });
  }
}

export function toast(title, detail, stampText) {
  const box = document.getElementById("toasts");
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  const stamp = document.createElement("span");
  stamp.className = "stamp";
  stamp.textContent = stampText;
  const text = document.createElement("span");
  text.textContent = title;
  const small = document.createElement("small");
  small.textContent = detail;
  text.appendChild(small);
  t.append(stamp, text);
  box.appendChild(t);
  stampSlam(stamp);
  setTimeout(() => {
    if (prefersReduced()) { t.remove(); return; }
    animate(t, { opacity: 0, y: -16, duration: 300, ease: "inQuad", onComplete: () => t.remove() });
  }, 2800);
}
