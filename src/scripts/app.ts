import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

// dev-only handles so headless verification can pump frames while the tab is hidden
if (import.meta.env.DEV) {
  const w = window as unknown as Record<string, unknown>;
  w.__gsap = gsap;
  w.__ScrollTrigger = ScrollTrigger;
}

const reducedMotion = document.documentElement.classList.contains("reduced-motion");

/* ---------- text splitting helpers ---------- */

/** Wrap every character of an element's text (walking nested elements) in
 *  masked spans so they can be staggered in from below. */
function splitChars(el: Element) {
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const ch of node.textContent ?? "") {
        if (ch.trim() === "") {
          frag.appendChild(document.createTextNode(ch));
          continue;
        }
        const mask = document.createElement("span");
        mask.className = "word-mask";
        const char = document.createElement("span");
        char.className = "char";
        char.textContent = ch;
        mask.appendChild(char);
        frag.appendChild(mask);
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(walk);
    }
  };
  el.setAttribute("data-split", "");
  [...el.childNodes].forEach(walk);
  return [...el.querySelectorAll<HTMLElement>(".char")];
}

/** Wrap every word of an element in a span (nested elements preserved). */
function splitWords(el: Element) {
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      const parts = (node.textContent ?? "").split(/(\s+)/);
      for (const part of parts) {
        if (part.trim() === "") {
          frag.appendChild(document.createTextNode(part));
        } else {
          const word = document.createElement("span");
          word.className = "word";
          word.textContent = part;
          frag.appendChild(word);
        }
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(walk);
    }
  };
  el.setAttribute("data-split", "");
  [...el.childNodes].forEach(walk);
  return [...el.querySelectorAll<HTMLElement>(".word")];
}

/* ---------- smooth scroll ---------- */

function initLenis() {
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href") ?? "");
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: 0 });
    });
  });

  return lenis;
}

/* ---------- intro: preloader + hero ---------- */

function playIntro() {
  const preloader = document.getElementById("preloader");
  const num = document.getElementById("preloader-num");
  const count = document.getElementById("preloader-count");
  const brand = document.getElementById("preloader-brand");
  const bar = document.getElementById("preloader-bar");
  const heroChars = [...document.querySelectorAll("#hero-title .line")].flatMap((line) =>
    splitChars(line)
  );

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  if (preloader && num && count && brand && bar) {
    // the bloat melts away: 100kb counts down to 0kb…
    const counter = { v: 100 };
    tl.to(counter, {
      v: 0,
      duration: 1.4,
      ease: "power3.inOut",
      onUpdate: () => {
        num.textContent = String(Math.round(counter.v));
      },
    });
    tl.to(bar, { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0);

    // …and zero kb resolves into the studio it names
    tl.to(count, { opacity: 0, scale: 0.9, duration: 0.35, ease: "power2.in" }, "-=0.1");
    tl.fromTo(
      brand,
      { opacity: 0, scale: 1.06 },
      { opacity: 1, scale: 1, duration: 0.6 },
      "-=0.1"
    );
    tl.to(preloader, {
      yPercent: -100,
      duration: 0.9,
      ease: "expo.inOut",
      onComplete: () => preloader.remove(),
    }, "+=0.55");
    tl.add("hero", "-=0.35");
  } else {
    tl.add("hero");
  }

  tl.from(
    heroChars,
    {
      yPercent: 115,
      duration: 1.1,
      stagger: { each: 0.02, from: "start" },
    },
    "hero"
  )
    .to(".hero-eyebrow", { opacity: 1, y: 0, duration: 0.8 }, "hero+=0.45")
    .to(".hero-sub", { opacity: 1, duration: 0.9 }, "hero+=0.6")
    .to(".hero-foot", { opacity: 1, duration: 0.9 }, "hero+=0.75");

  gsap.set(".hero-eyebrow", { y: 14 });
}

/* ---------- generic scroll reveals ---------- */

function initReveals() {
  document
    .querySelectorAll<HTMLElement>("[data-reveal]:not(.hero-eyebrow):not(.hero-sub):not(.hero-foot)")
    .forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        }
      );
    });

  // manifesto — word-by-word ink-in, scrubbed to scroll
  const manifesto = document.querySelector("[data-manifesto]");
  if (manifesto) {
    const words = splitWords(manifesto);
    gsap.fromTo(
      words,
      { opacity: 0.12 },
      {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: manifesto,
          start: "top 78%",
          end: "bottom 45%",
          scrub: 0.6,
        },
      }
    );
  }

  // hero recedes — drifts up, scales down and dims as you leave it
  gsap.to("#hero-title", {
    yPercent: -22,
    scale: 0.94,
    opacity: 0.15,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  // footer watermark rises from below the fold
  const watermark = document.querySelector("[data-watermark]");
  if (watermark) {
    gsap.fromTo(
      watermark,
      { yPercent: 55 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer",
          start: "top 85%",
          end: "bottom bottom",
          scrub: 0.6,
        },
      }
    );
  }
}

/* ---------- app showcases: pinned scene scrub ---------- */

function initShowcases() {
  const mm = gsap.matchMedia();

  document.querySelectorAll<HTMLElement>("[data-showcase]").forEach((section) => {
    const track = section.querySelector<HTMLElement>("[data-stage-track]");
    const device = section.querySelector<HTMLElement>("[data-device]");
    if (!track || !device) return;

    mm.add("(min-width: 900px)", () => {
      gsap.set(device, { transformPerspective: 1000 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
        },
      });

      // the device rises out of the fold and settles…
      tl.fromTo(
        device,
        { yPercent: 60, scale: 1.35, rotateX: 26 },
        { yPercent: 0, scale: 1, rotateX: 0, duration: 1.4, ease: "power2.out" }
      );
      // …floats while the section holds…
      tl.to(device, { yPercent: -4, duration: 0.8, ease: "sine.inOut" });
      // …and eases back as the pin releases
      tl.to(device, { scale: 0.97, duration: 0.4, ease: "power1.in" });

      return () => {
        gsap.set(device, { clearProps: "all" });
      };
    });
  });
}

/* ---------- review marquees lean with scroll velocity ---------- */

function initVelocitySkew() {
  // skew the row wrapper — the inner track's transform is owned by its CSS marquee animation
  const tracks = document.querySelectorAll<HTMLElement>(".review-row");
  if (!tracks.length) return;

  const proxy = { skew: 0 };
  const clamp = gsap.utils.clamp(-7, 7);

  ScrollTrigger.create({
    onUpdate: (self) => {
      const skew = clamp(self.getVelocity() / -350);
      if (Math.abs(skew) > Math.abs(proxy.skew)) {
        proxy.skew = skew;
        gsap.to(proxy, {
          skew: 0,
          duration: 0.9,
          ease: "power3",
          overwrite: true,
          onUpdate: () => {
            tracks.forEach((t) => {
              t.style.transform = `skewX(${proxy.skew}deg)`;
            });
          },
        });
      }
    },
  });
}

/* ---------- boot ---------- */

if (!reducedMotion) {
  initLenis();
  playIntro();
  initReveals();
  initShowcases();
  initVelocitySkew();

  // fonts shift metrics for the split hero — refresh triggers once loaded
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
