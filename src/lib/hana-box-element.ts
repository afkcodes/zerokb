// A month in a box that can be asked, as Hana shows it.
import { LIMIT, payments, rupees, spent, type Payment, type Question } from "../data/hana";
import { blocks, layOut, opened, place, sealed, sign, type Tile, type View } from "./hana-box";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const FLIGHT = 640;
const FALL = 760;
const AFTER = 78;

class HanaBox extends HTMLElement {
  private box = this.querySelector<HTMLElement>(".box")!;
  private tiles = this.querySelector<HTMLElement>(".tiles")!;
  private blocks = this.querySelector<HTMLElement>(".blocks")!;
  private said = this.querySelector<HTMLElement>(".said")!;
  private tabs = [...this.querySelectorAll<HTMLButtonElement>(".seg button")];
  private each = new Map<Payment, HTMLElement>();
  private view: View = "what";
  private width = 0;
  private landing = 0;
  private flying = false;
  private tour: number[] = [];

  connectedCallback() {
    for (const payment of payments) {
      const tile = document.createElement("i");
      tile.innerHTML = sign("lock", 22);
      this.tiles.append(tile);
      this.each.set(payment, tile);
    }
    this.tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        this.stopTour();
        this.show(tab.dataset.view as View);
      });
    });
    this.blocks.addEventListener("click", (event) => {
      const block = (event.target as Element).closest<HTMLElement>(".block");
      if (!block) return;
      this.stopTour();
      this.open(block);
    });
    const falls = this.hasAttribute("data-falls") && !calm.matches;
    if (falls) this.fall();
    new ResizeObserver(() => {
      if (this.box.clientWidth === this.width) return;
      this.width = this.box.clientWidth;
      this.settle();
    }).observe(this.box);
    if (!falls) this.startTour();
  }

  /** The first time, each payment falls into the month, and what is left goes down with it. */
  private fall() {
    this.width = this.box.clientWidth;
    this.blocks.innerHTML = blocks(this.view, this.width, this.box.clientHeight);
    const tiles = this.lay(this.view);
    this.put(tiles, 1.5);
    this.classList.add("falling");
    const above = this.box.getBoundingClientRect().top - this.getBoundingClientRect().top;
    const left = this.querySelector<HTMLElement>("[data-left]")!;
    let still = LIMIT;
    left.textContent = rupees(still);
    const inOrder = [...tiles].sort(([, a], [, b]) => b.rect.y + b.rect.h - (a.rect.y + a.rect.h) || a.rect.x - b.rect.x);
    inOrder.forEach(([payment, { rect }], at) => {
      this.each.get(payment)!.animate(
        [
          { transform: `translateY(${-(above + rect.y + rect.h + 40)}px)`, easing: "cubic-bezier(.45, 0, .85, .65)" },
          { transform: "none", offset: 0.7, easing: "cubic-bezier(.2, .6, .4, 1)" },
          { transform: "translateY(-7px)", offset: 0.84, easing: "cubic-bezier(.6, 0, .8, .4)" },
          { transform: "none" },
        ],
        { duration: FALL, delay: at * AFTER, fill: "backwards" },
      );
      window.setTimeout(() => {
        still -= payment.rupees;
        if (this.classList.contains("falling")) left.textContent = rupees(still);
      }, at * AFTER + FALL * 0.7);
    });
    this.landing = window.setTimeout(() => {
      this.settle();
      this.startTour();
    }, inOrder.length * AFTER + FALL);
  }

  /** Shows by itself, once, what pressing does. The first touch ends it. */
  private startTour() {
    if (calm.matches) return;
    const steps = this.tabs.map((tab) => tab.dataset.view as View);
    const order = this.dataset.kind === "ask" ? [...steps.slice(1), steps[0]] : steps.slice(1);
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        watch.disconnect();
        this.tour = order.map((view, at) => window.setTimeout(() => this.show(view), 1800 + at * 2800));
      },
      { threshold: 0.6 },
    );
    watch.observe(this.box);
    for (const touch of ["pointerdown", "focusin"]) {
      this.addEventListener(touch, () => {
        watch.disconnect();
        this.stopTour();
      });
    }
  }

  private stopTour() {
    this.tour.forEach(clearTimeout);
    this.tour = [];
  }

  private lay(view: View) {
    const { clientWidth: w, clientHeight: h } = this.box;
    return view === "server" ? sealed(w, h) : layOut(view, w, h).tiles;
  }

  private put(tiles: Map<Payment, Tile>, inset = 0) {
    for (const [payment, { rect, colour }] of tiles) {
      const { x, y, w, h } = rect;
      const tile = this.each.get(payment)!;
      tile.style.cssText = `${place({ x: x + inset, y: y + inset, w: Math.max(2, w - inset * 2), h: Math.max(2, h - inset * 2) })};background:${colour}`;
    }
  }

  /** As it is at rest, with nothing on its way. */
  private settle() {
    clearTimeout(this.landing);
    this.flying = false;
    if (this.classList.contains("falling")) {
      this.classList.remove("falling");
      this.querySelector("[data-left]")!.textContent = rupees(LIMIT - spent);
      this.each.forEach((tile) => tile.getAnimations().forEach((one) => one.cancel()));
    }
    this.box.classList.remove("flying");
    this.box.classList.toggle("sealed", this.view === "server");
    this.box.querySelector(".open")?.remove();
    this.blocks.inert = this.view === "server";
    const { clientWidth: w, clientHeight: h } = this.box;
    this.blocks.innerHTML = this.view === "server" ? "" : blocks(this.view, w, h);
    this.put(this.lay(this.view));
  }

  /** The same payments, each going to where the other question puts it. */
  private show(view: View) {
    if (view === this.view) return;
    if (this.classList.contains("falling")) this.settle();
    const before = this.view;
    this.view = view;
    this.tabs.forEach((tab, at) => {
      const now = tab.dataset.view === view;
      tab.setAttribute("aria-pressed", String(now));
      if (!now) return;
      tab.parentElement!.style.setProperty("--at", String(at));
      this.said.textContent = tab.dataset.said!;
    });
    if (calm.matches) return this.settle();
    this.box.querySelector(".open")?.remove();
    if (!this.flying) this.put(this.lay(before));
    this.flying = true;
    // Where they are now has to be drawn before they leave it.
    void this.box.offsetWidth;
    this.box.classList.add("flying");
    this.box.classList.toggle("sealed", view === "server");
    this.put(this.lay(view), view === "server" ? 0 : 1.5);
    clearTimeout(this.landing);
    this.landing = window.setTimeout(() => this.settle(), FLIGHT);
  }

  /** A block grows over the box, and says what is in it. */
  private open(block: HTMLElement) {
    const view = this.view as Question;
    const { groups } = layOut(view, this.box.clientWidth, this.box.clientHeight);
    const page = document.createElement("div");
    page.className = "open";
    page.innerHTML = opened(groups[Number(block.dataset.at)], view);
    page.style.cssText = block.style.cssText;
    this.box.append(page);
    const from = page.style.cssText;
    void page.offsetWidth;
    page.classList.add("wide");
    const close = () => {
      this.blocks.inert = false;
      page.classList.remove("wide");
      page.style.cssText = from;
      window.setTimeout(() => page.remove(), calm.matches ? 0 : 380);
      this.blocks.querySelector<HTMLElement>(`[data-at="${block.dataset.at}"]`)?.focus({ preventScroll: true });
    };
    this.blocks.inert = true;
    const back = page.querySelector<HTMLButtonElement>(".back")!;
    back.focus({ preventScroll: true });
    back.addEventListener("click", close);
    page.addEventListener("keydown", (event) => event.key === "Escape" && close());
  }
}

customElements.define("hana-box", HanaBox);
