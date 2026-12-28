export interface Product {
  id: string;
  name: string;
  type: "Apps" | "Games";
  category: string;
  tagline: string;
  description: string;
  screen: { img: string; alt: string; height: number };
  features: { title: string; body: string }[];
  stats: { value: string; label: string }[];
  /** Said in place of a store's button until it is out. */
  soon?: string;
  links: { label: string; href: string }[];
}

export const apps: Product[] = [
  {
    id: "intermittent",
    name: "Intermittent",
    type: "Apps",
    category: "Fasting tracker",
    tagline: "A fasting timer with a science library.",
    description: "Track your fast and read about the science behind each phase. Intermittent works offline and keeps your data on your phone. It’s free, with no ads or sign-up.",
    screen: {
      img: "/screens/intermittent-1.webp",
      alt: "Intermittent fasting timer showing the current biological phase",
      height: 1583,
    },
    features: [
      {
        title: "Follow the phases",
        body: "Explore six phases on a 72-hour timeline, from Fed to Deep Fast.",
      },
      {
        title: "Check the sources",
        body: "Read the full articles in the science library and follow the references back to the original research.",
      },
      {
        title: "Cheer each other on",
        body: "Invite friends to a private circle where you can give each other a round of applause.",
      },
    ],
    stats: [
      { value: "5.0 ★", label: "App Store" },
      { value: "5.0 ★", label: "Google Play" },
      { value: "Free", label: "No paywalls" },
    ],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/intermittent-fasting-tracker/id6767781311" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=co.zerokb.intermittentfasting.app" },
      { label: "intermittentfast.ing", href: "https://intermittentfast.ing" },
    ],
  },
  {
    id: "vento",
    name: "Vento",
    type: "Apps",
    category: "Expense tracker",
    tagline: "Your money. Your device. Your rules.",
    description: "Track spending, plan for subscriptions and set savings goals. Vento keeps your finances on your phone, with optional AES-256 encrypted sync.",
    screen: {
      img: "/screens/vento-1.webp",
      alt: "Vento dashboard with balance and spending overview",
      height: 1587,
    },
    features: [
      {
        title: "Open straight to your balance",
        body: "Check balances, budgets and trends the moment you open the app. You don’t need an account.",
      },
      {
        title: "Keep to a budget",
        body: "Set money aside in envelopes for groceries, rent or a weekend away. Vento nudges you before you go over.",
      },
      {
        title: "Spot patterns privately",
        body: "See when you spend the most with spending heatmaps. Your phone does the maths, so we never see your data.",
      },
    ],
    stats: [
      { value: "5.0 ★", label: "Google Play" },
      { value: "0", label: "Ads & trackers" },
      { value: "100%", label: "Local-first" },
    ],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=money.vento.expense.tracker" },
      { label: "App Store", href: "https://apps.apple.com/us/app/vento-expense-budget-tracker/id6768727966" },
      { label: "vento.money", href: "https://vento.money" },
    ],
  },
];

export const lanternNight: Product = {
  id: "lantern-night",
  name: "Lantern Night",
  type: "Games",
  category: "Puzzle game",
  tagline: "Pour the light. Fill the sky.",
  description: "A quiet puzzle set at a festival by the water. Pour glowing light between glass lanterns until each one holds a single colour, then watch it float into the night.",
  screen: {
    img: "/lantern-night/pour.webp",
    alt: "A glass lantern pouring green light into another above a village at night",
    height: 1600,
  },
  features: [
    {
      title: "Play at your own pace",
      body: "Tap a lantern to lift it, then tap another to pour. There are no timers, so every level waits for you.",
    },
    {
      title: "Find your rhythm",
      body: "The puzzles adapt as you play. Solve quickly and the levels get harder. Get stuck and the next try is a little kinder.",
    },
    {
      title: "Grow your festival",
      body: "Every level lights more of the village. Add boats, a paper dragon and fireworks.",
    },
  ],
  stats: [
    { value: "4,000", label: "Levels" },
    { value: "Free", label: "With ads" },
    { value: "Daily", label: "New puzzle" },
  ],
  soon: "Coming soon to Google Play",
  links: [{ label: "Privacy policy", href: "/lantern-night/privacy/" }],
};

/** Has a page of its own, so what is said there is not said here. */
export const hana: Product = {
  id: "hana",
  name: "Hana",
  type: "Apps",
  category: "Shared expenses",
  tagline: "The month you share, in one box.",
  description: "Hana adds up what your family spends, works out who owes whom after a trip, and keeps your own money beside it. It’s locked on your phone, and there’s no account to make.",
  screen: {
    img: "/hana/family.webp",
    alt: "A family’s December in Hana: a box filled with coloured blocks, each as large as what it cost",
    height: 1600,
  },
  features: [],
  stats: [],
  soon: "Coming soon to Google Play",
  links: [{ label: "What stays private", href: "#private" }],
};

export const products = [...apps, hana, lanternNight];
