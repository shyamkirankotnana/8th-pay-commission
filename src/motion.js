import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -16 });
    });
  });
}

function reveals() {
  gsap.set("[data-pop]", { opacity: 0, y: 40, scale: 0.94 });
  ScrollTrigger.batch("[data-pop]", {
    start: "top 90%",
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.7)", stagger: 0.08, overwrite: true
    })
  });
}

function parallax() {
  const layers = [[".layer-stars", 60], [".layer-sun", 160], [".layer-clouds", 100], [".layer-city", 50], [".layer-palms", 18]];
  layers.forEach(([sel, y]) => {
    gsap.to(sel, {
      y, ease: "none",
      scrollTrigger: { trigger: "#play", start: "top top", end: "bottom top", scrub: true }
    });
  });
  gsap.to(".cloud-a", { x: 50, duration: 9, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".cloud-b", { x: -40, duration: 11, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".cloud-c", { x: 30, duration: 13, yoyo: true, repeat: -1, ease: "sine.inOut" });
}

function pinnedStory() {
  const story = document.getElementById("story");
  const track = document.getElementById("story-track");
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

  const mm = gsap.matchMedia();
  mm.add("(min-width: 760px)", () => {
    if (distance() <= 0) { story.classList.add("no-pin"); return; }
    story.classList.remove("no-pin");
    gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: story, start: "top top", end: () => "+=" + distance() * 1.2,
        pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
  });
  mm.add("(max-width: 759px)", () => { story.classList.add("no-pin"); });
}

export function initMotion(reduced) {
  if (reduced) {
    document.getElementById("story").classList.add("no-pin");
    return;
  }
  smoothScroll();
  reveals();
  parallax();
  pinnedStory();
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
