/** Lantern Night as an app showcase (AppShowcase.astro), with its own palette like every product here. */
export const lanternNight = {
  name: "Lantern Night",
  tagline: "Pour the light. Fill the sky.",
  description:
    "A calm puzzle at a festival by the water. Pour glowing light between glass lanterns until each one holds a single colour, then watch it float up into the night. 4,000 levels start gently and adapt to how you play: solve quickly and they rise to meet you, get stuck and the next try is a little kinder.",
  screen: {
    img: "/lantern-night/pour.webp",
    alt: "A glass lantern pouring green light into another, above a village at night",
  },
  bezelScale: 0.026,
  features: [
    {
      title: "Easy to learn, slow to master",
      body: "Tap a lantern to lift it, tap another to pour. No timers, so every level waits for you.",
    },
    {
      title: "Levels that know you",
      body: "The game follows how you play and picks the version of each level that suits you.",
    },
    {
      title: "A festival that grows",
      body: "Every level lights more of the village. Add boats, a paper dragon and fireworks.",
    },
  ],
  stats: [
    { value: "4,000", label: "Levels" },
    { value: "Free", label: "With ads" },
    { value: "Daily", label: "New puzzle" },
  ],
  links: [{ label: "Privacy policy", href: "/lantern-night/privacy/" }],
  bg: "#0e1030",
  ink: "#f6ecd6",
  inkDim: "rgba(246, 236, 214, 0.66)",
  accent: "#ffc86a",
  line: "rgba(246, 236, 214, 0.16)",
};
