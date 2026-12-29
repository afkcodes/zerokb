// How Hana lays out a month: the same rules as the app's own box
// (app/lib/design/components/box/arrange.dart there), so what stands on the page is what a phone shows.

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Room = "huge" | "large" | "usual" | "low" | "narrow" | "line" | "least";

export const PAD = 7;
const GAP = 4;
const CURVE = 14;
const INNER_CURVE = 23;

// Nothing to press is lower than LOW or smaller than a square of LEAST.
const LOW = 58;
const LEAST = 48;
const ROW = 40;
const EASY = 62;
const AMOUNT = { w: 60, h: 48 };
const NAME = 100;
const NAMED = 0.12;
const FOR_SMALL = 0.45;
const ALIKE = 0.6;

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
const area = (one: Rect) => one.w * one.h;
const long = (one: Rect) => Math.max(one.w / one.h, one.h / one.w);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** A box as wide as a page is one from a phone, held closer. */
export const near = (width: number) => (width > 700 ? 1.35 : 1);

/** Places blocks, the largest first, in a box that is `full` of them. Areas follow `parts`. */
export function arrange(parts: number[], width: number, height: number, full: number) {
  const by = near(width);
  return onPhone(parts, width / by, height / by, full).map(({ rect, corners }) => ({
    rect: { x: rect.x * by, y: rect.y * by, w: rect.w * by, h: rect.h * by },
    corners: corners.map((one) => `${Math.round(one * by)}px`).join(" "),
  }));
}

function onPhone(parts: number[], width: number, height: number, full: number) {
  const inner = { w: width - PAD * 2, h: height - PAD * 2 };
  const high = inner.h * clamp(full, 0, 1);
  const wide = high >= LOW
    ? inner.w
    : Math.min(inner.w, Math.max((inner.w * high) / LOW, parts.length * (LOW + GAP) - GAP));
  return laid(parts, { x: 0, y: 0, w: wide + GAP, h: Math.max(high, LOW) + GAP }).map((one) => {
    const rect = {
      x: PAD + one.x,
      y: height - PAD - (one.y + one.h) + GAP,
      w: one.w - GAP,
      h: one.h - GAP,
    };
    return { rect, corners: corners(rect, width, height) };
  });
}

/** A corner that meets the box follows its curve. */
function corners(one: Rect, width: number, height: number) {
  const meet = (a: number, b: number) => Math.abs(a - b) < 1.5;
  const left = meet(one.x, PAD);
  const right = meet(one.x + one.w, width - PAD);
  const top = meet(one.y, PAD);
  const bottom = meet(one.y + one.h, height - PAD);
  return [top && left, top && right, bottom && right, bottom && left]
    .map((meets) => (meets ? INNER_CURVE : CURVE));
}

function laid(parts: number[], room: Rect) {
  const shares = share(parts, room);
  let best: Rect[] = [];
  let against = Infinity;
  for (let from = shares.length; from >= 1; from--) {
    for (const way of ways(shares, from, room)) {
      const off = faults(way, shares);
      if (off < against) [best, against] = [way, off];
    }
  }
  return best;
}

/** What each gets: what it cost, but for the small ones, which would not be seen. */
function share(parts: number[], room: Rect) {
  const whole = area(room);
  const thin = LEAST + GAP;
  const seen = (thin * (room.h < ROW * 2 ? room.h : thin)) / whole;
  const easy = clamp(Math.sqrt((whole * FOR_SMALL) / Math.max(1, parts.length - 1)), LEAST, EASY) + GAP;
  const each = Math.max(seen, (easy * easy) / whole);
  let left = sum(parts);
  let large = parts.length;
  while (large > 0 && !((parts[large - 1] / left) * (1 - each * (parts.length - large)) >= each)) {
    left -= parts[--large];
  }
  const many = parts.length - large;
  const forSmall = large === 0 ? 1 : each * many;
  const shares = parts.slice(0, large).map((part) => (part / left) * (1 - forSmall));
  const small = parts.slice(large);
  const cost = sum(small);
  const mean = forSmall / Math.max(1, many);
  const floor = Math.min(mean, Math.max(seen, mean * ALIKE));
  const most = shares.at(-1) ?? Infinity;
  for (const part of small) {
    shares.push(Math.min(most, floor + (cost > 0 ? ((mean - floor) * many * part) / cost : mean - floor)));
  }
  const all = sum(shares);
  return shares.map((one) => one / all);
}

function* ways(shares: number[], from: number, room: Rect): Generator<Rect[]> {
  const first = shares.slice(0, from);
  const together = shares.slice(from);
  if (!together.length) {
    yield squarify(shares, room);
    return;
  }
  const rest = sum(together);
  const thin = LEAST + GAP;
  const wide = Math.min(room.w * (1 - rest), room.w - thin);
  yield [
    ...squarify(first, { ...room, w: wide }),
    ...rows(together, { x: wide, y: 0, w: room.w - wide, h: room.h }),
  ];
  const high = Math.min(room.h * (1 - rest), room.h - thin);
  if (high > thin) {
    yield [
      ...squarify(first, { ...room, h: high }),
      ...rows(together, { x: 0, y: high, w: room.w, h: room.h - high }),
    ];
  }
  for (let after = 1; after <= from; after++) {
    const placed = squarify([...first.slice(0, after), rest, ...first.slice(after)], room);
    const [corner] = placed.splice(after, 1);
    yield [...placed, ...rows(together, corner)];
  }
}

/** How much there is to say against a way of laying them out. */
function faults(rects: Rect[], shares: number[]) {
  const whole = sum(rects.map(area));
  const all = sum(shares);
  let worst = 0;
  let lacks = 0;
  rects.forEach((one, place) => {
    const shortest = Math.min(one.w, one.h);
    worst = Math.max(worst, long(one));
    lacks += Math.max(0, AMOUNT.w - one.w) + Math.max(0, AMOUNT.h - one.h);
    const says = (one.w >= AMOUNT.w - 4 && one.h >= AMOUNT.h) || (one.w >= 90 && one.h >= 34);
    if (!says) lacks += 10;
    if (shares[place] >= NAMED * all) lacks += Math.max(0, NAME - one.w);
    lacks += 200 * Math.abs(area(one) / whole - shares[place] / all);
    lacks += 4 * Math.max(0, LEAST - shortest);
    if (shortest < ROW - 4) lacks += 500 + 60 * (ROW - 4 - shortest);
    const before = place === 0 ? Infinity : area(rects[place - 1]) * 1.08;
    if (area(one) > before) lacks += 500 + 1500 * (area(one) / before - 1);
  });
  return worst + lacks / 10;
}

function rows(shares: number[], room: Rect) {
  const all = sum(shares);
  const inRows = (count: number) => {
    const placed: Rect[] = [];
    let from = 0;
    let top = room.y;
    for (let row = 0; row < count; row++) {
      const extra = row < count - (shares.length % count) ? 0 : 1;
      const inRow = shares.slice(from, from + Math.floor(shares.length / count) + extra);
      const total = sum(inRow);
      const high = (room.h * total) / all;
      let at = room.x;
      for (const one of inRow) {
        const wide = (room.w * one) / total;
        placed.push({ x: at, y: top, w: wide, h: high });
        at += wide;
      }
      top += high;
      from += inRow.length;
    }
    return placed;
  };
  let best = inRows(1);
  for (let count = 2; count <= shares.length; count++) {
    const other = inRows(count);
    if (faults(other, shares) < faults(best, shares)) best = other;
  }
  return best;
}

/** Fills `into` with parts of it, the largest first, each as near to a square as it can be. */
export function squarify(parts: number[], into: Rect): Rect[] {
  const all = sum(parts);
  const areas = parts.map((part) => (part / all) * area(into));
  const placed: Rect[] = [];
  const worst = (row: number[], side: number) => {
    const total = sum(row);
    return Math.max(
      (side * side * Math.max(...row)) / (total * total),
      (total * total) / (side * side * Math.min(...row)),
    );
  };
  let room = { ...into };
  let from = 0;
  while (from < areas.length) {
    const side = Math.min(room.w, room.h);
    let row = [areas[from]];
    while (from + row.length < areas.length) {
      const longer = [...row, areas[from + row.length]];
      if (worst(longer, side) > worst(row, side)) break;
      row = longer;
    }
    const along = room.w < room.h;
    const deep = sum(row) / side;
    let at = along ? room.x : room.y;
    for (const one of row) {
      const size = one / deep;
      placed.push(along ? { x: at, y: room.y, w: size, h: deep } : { x: room.x, y: at, w: deep, h: size });
      at += size;
    }
    room = along
      ? { ...room, y: room.y + deep, h: room.h - deep }
      : { ...room, x: room.x + deep, w: room.w - deep };
    from += row.length;
  }
  return placed;
}

/** What there is room to say. A name that would be cut gives way to its sign. */
export function roomIn({ w, h }: Rect, name: string, amount: string, hasSign: boolean): Room {
  const nameWidth = name.length * 7.6;
  const amountWidth = [...amount].reduce((wide, one) => wide + (one === "," ? 3.6 : 8.3), 0);
  const cut = hasSign && nameWidth + 24 > w;
  if (w > 260 && h > 150) return "huge";
  if (w > 150 && h > 104) return "large";
  if (w >= 84 && h >= 52 && !cut) return "usual";
  if (w >= 150 && h >= 26) return "low";
  if (hasSign && h >= 26 && h < 52 && w >= amountWidth + 60) return "line";
  if (w >= amountWidth + 13 && h >= 44) return "narrow";
  if (hasSign && h >= 26 && w >= amountWidth + 46) return "line";
  return "least";
}
