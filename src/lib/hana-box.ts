import { arrange, near, PAD, roomIn, squarify, type Rect } from "./box";
import { grouped, LIMIT, payments, rupees, spent, type Group, type Payment, type Question } from "../data/hana";
import { signs, type Sign } from "../data/hana-signs";

/** What the box can be asked. "server" is how our server has the same payments. */
export type View = Question | "server";

export interface Tile {
  rect: Rect;
  colour: string;
}

export const sign = (name: Sign, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="${signs[name]}"/></svg>`;

const px = (value: number) => `${Math.round(value * 100) / 100}px`;
export const place = ({ x, y, w, h }: Rect) => `left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h)}`;

/** The same in parts of the box, for a page that is built before anybody knows how wide it is. */
const placeIn = ({ x, y, w, h }: Rect, width: number, height: number) => {
  const part = (value: number, of: number) => `${Math.round((value / of) * 10000) / 100}%`;
  return `left:${part(x, width)};top:${part(y, height)};width:${part(w, width)};height:${part(h, height)}`;
};

/** Where every group lies in a box of that size, and every payment inside its group. */
export function layOut(view: Question, width: number, height: number) {
  const groups = grouped(view);
  const cells = arrange(groups.map((one) => one.rupees), width, height, spent / LIMIT);
  const tiles = new Map<Payment, Tile>();
  groups.forEach((group, at) => {
    squarify(group.payments.map((one) => one.rupees), cells[at].rect).forEach((rect, index) => {
      tiles.set(group.payments[index], { rect, colour: group.colour });
    });
  });
  return { groups, cells, tiles };
}

/** The same payments as sealed changes: nothing tells one from another. */
export function sealed(width: number, height: number) {
  const across = width > 700 ? 9 : width > 360 ? 6 : 5;
  const down = Math.ceil(payments.length / across);
  const pad = PAD * near(width);
  const gap = 5;
  const w = (width - pad * 2 - gap * (across - 1)) / across;
  const h = (height - pad * 2 - gap * (down - 1)) / down;
  return new Map<Payment, Tile>(
    payments.map((payment, at) => [
      payment,
      {
        rect: { x: pad + (at % across) * (w + gap), y: pad + Math.floor(at / across) * (h + gap), w, h },
        colour: "#3a3349",
      },
    ]),
  );
}

function words(group: Group, { w, h }: Rect, by: number) {
  const amount = `<b>${rupees(group.rupees)}</b>`;
  const name = `<span>${group.name}</span>`;
  const room = roomIn({ w: w / by, h: h / by }, group.name, rupees(group.rupees), !!group.sign);
  const small = group.sign ? sign(group.sign, 20) : `<span>${group.name[0]}</span>`;
  const said = {
    huge: `${name}${amount}${group.sign ? sign(group.sign, 44) : ""}`,
    large: `${name}${amount}${group.sign ? sign(group.sign, 26) : ""}`,
    usual: name + amount,
    low: name + amount,
    narrow: small + amount,
    line: small + amount,
    least: small,
  }[room];
  return { room, said };
}

/** The blocks of a box as markup, for the page as it is built and for every change after it. */
export function blocks(view: Question, width: number, height: number, built = false) {
  const { groups, cells } = layOut(view, width, height);
  return groups
    .map((group, at) => {
      const { rect, corners } = cells[at];
      const { room, said } = words(group, rect, near(width));
      return `<button type="button" class="block ${room}" data-at="${at}" aria-label="${group.name}, ${rupees(group.rupees)}. Show the payments" style="${built ? placeIn(rect, width, height) : place(rect)};border-radius:${corners};background:${group.colour}">${said}</button>`;
    })
    .join("");
}

/** What a block opens into: its payments, with what the question itself does not say. */
export function opened(group: Group, view: Question) {
  const rows = group.payments.map((one) => {
    const beside = { what: one.by, who: one.of, whom: one.by }[view];
    return `<li><span>${one.what}<small>${one.day} Dec, ${beside}</small></span><b>${rupees(one.rupees)}</b></li>`;
  });
  return `<button type="button" class="back" aria-label="Back to the whole month">${sign("left", 20)}</button>
    <p><span>${group.name}</span><b>${rupees(group.rupees)}</b></p>
    <ul>${rows.join("")}</ul>`;
}
