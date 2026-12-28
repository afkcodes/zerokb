import type { Sign } from "./hana-signs";

// One December of a family that does not exist: the same one Hana's own demo has, so the page and the
// screenshots on it agree to the rupee.

export const LIMIT = 80_000;

export interface Payment {
  day: number;
  what: string;
  of: keyof typeof categories;
  rupees: number;
  by: "Asha" | "Priya" | "Amma";
  whom?: keyof typeof forWhom;
}

interface Look {
  colour: string;
  sign?: Sign;
}

const colours = {
  blue: "#83a4ff",
  lime: "#c0ec5e",
  orange: "#ff8730",
  cyan: "#65f0fd",
  pink: "#fa8acb",
  yellow: "#edba00",
  lilac: "#d3b2ff",
  green: "#10dd85",
};

const categories = {
  Home: { colour: colours.blue, sign: "house" },
  Groceries: { colour: colours.lime, sign: "basket" },
  "Eating out": { colour: colours.orange, sign: "fork" },
  "Getting around": { colour: colours.cyan, sign: "car" },
  Shopping: { colour: colours.pink, sign: "bag" },
  Bills: { colour: colours.yellow, sign: "bolt" },
  Fun: { colour: colours.lilac, sign: "ticket" },
  Health: { colour: colours.green, sign: "heart" },
  Learning: { colour: colours.cyan, sign: "book" },
} satisfies Record<string, Look>;

export const people = {
  Asha: { colour: "#cbc8d3" },
  Priya: { colour: colours.lime },
  Amma: { colour: colours.orange },
} satisfies Record<string, Look>;

const forWhom = {
  Everyone: { colour: "#a79fba", sign: "family" },
  Kabir: { colour: colours.green },
  Amma: { colour: colours.orange },
  "The car": { colour: colours.yellow, sign: "car" },
  Bruno: { colour: colours.lilac, sign: "pet" },
} satisfies Record<string, Look>;

export const payments: Payment[] = [
  { day: 1, what: "Rent", of: "Home", rupees: 22000, by: "Asha" },
  { day: 2, what: "BigBasket", of: "Groceries", rupees: 3240, by: "Priya" },
  { day: 3, what: "School fee", of: "Learning", rupees: 9500, by: "Priya", whom: "Kabir" },
  { day: 4, what: "School bus", of: "Getting around", rupees: 1800, by: "Priya", whom: "Kabir" },
  { day: 7, what: "Electricity", of: "Bills", rupees: 2860, by: "Asha" },
  { day: 8, what: "Petrol", of: "Getting around", rupees: 2500, by: "Asha", whom: "The car" },
  { day: 9, what: "Vegetables", of: "Groceries", rupees: 860, by: "Amma" },
  { day: 10, what: "Dog food", of: "Shopping", rupees: 1250, by: "Asha", whom: "Bruno" },
  { day: 11, what: "Swiggy", of: "Eating out", rupees: 780, by: "Priya" },
  { day: 12, what: "School shoes", of: "Shopping", rupees: 2199, by: "Priya", whom: "Kabir" },
  { day: 13, what: "DMart", of: "Groceries", rupees: 4120, by: "Asha" },
  { day: 14, what: "Football cards", of: "Fun", rupees: 120, by: "Asha", whom: "Kabir" },
  { day: 16, what: "Amma’s check-up", of: "Health", rupees: 5400, by: "Asha", whom: "Amma" },
  { day: 18, what: "Bedsheets", of: "Shopping", rupees: 1450, by: "Amma" },
  { day: 22, what: "Medicines", of: "Health", rupees: 1150, by: "Priya", whom: "Amma" },
  { day: 23, what: "Auto", of: "Getting around", rupees: 160, by: "Amma", whom: "Amma" },
  { day: 26, what: "Ice cream", of: "Eating out", rupees: 420, by: "Amma", whom: "Kabir" },
];

export const spent = payments.reduce((all, one) => all + one.rupees, 0);

export type Question = "what" | "who" | "whom";

export interface Group extends Look {
  name: string;
  rupees: number;
  payments: Payment[];
}

const looks: Record<Question, Record<string, Look>> = { what: categories, who: people, whom: forWhom };

/** The same payments, put together by the answer to a question, the largest first. */
export function grouped(question: Question): Group[] {
  const groups = new Map<string, Group>();
  for (const payment of payments) {
    const name = { what: payment.of, who: payment.by, whom: payment.whom ?? "Everyone" }[question];
    const group = groups.get(name) ?? { name, rupees: 0, payments: [], ...looks[question][name] };
    group.rupees += payment.rupees;
    group.payments.push(payment);
    groups.set(name, group);
  }
  for (const group of groups.values()) group.payments.sort((a, b) => b.rupees - a.rupees);
  return [...groups.values()].sort((a, b) => b.rupees - a.rupees);
}

const inRupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const rupees = (amount: number) =>
  `₹${Number.isInteger(amount) ? inRupees.format(amount) : inRupees.format(amount).replace(/\.(\d)$/, ".$10")}`;
