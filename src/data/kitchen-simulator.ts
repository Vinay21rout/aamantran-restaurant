export interface SimulatorBase {
  id: string;
  name: string;
  hinglishTag: string;
  price: number;
  dietary: "veg" | "non-veg";
  emoji: string;
}

export interface SimulatorSpice {
  id: string;
  name: string;
  hinglishQuote: string;
  extraCharge: number;
  heatDots: number;
}

export interface SimulatorAddon {
  id: string;
  name: string;
  funnyNote: string;
  charge: number;
}

export const CUSTOM_KITCHEN_PREP_FEE = 30;

export const SIMULATOR_BASES: SimulatorBase[] = [
  {
    id: "dum-handi",
    name: "Royal Saffron Dum Handi",
    hinglishTag: "Shahi basmati + sealed handi drama",
    price: 260,
    dietary: "non-veg",
    emoji: "🍲",
  },
  {
    id: "lachha-wrap",
    name: "Double-Ghee Lachha Roll Platter",
    hinglishTag: "Flaky crispy paratha + smoky filling",
    price: 210,
    dietary: "non-veg",
    emoji: "🌯",
  },
  {
    id: "paneer-skillet",
    name: "Sizzling Paneer Tikka Skillet",
    hinglishTag: "Charcoal roasted paneer + gravy",
    price: 240,
    dietary: "veg",
    emoji: "🧀",
  },
  {
    id: "wok-bowl",
    name: "Midnight Wok-Tossed Noodles & Gravy",
    hinglishTag: "High-flame Indo-Chinese magic",
    price: 220,
    dietary: "veg",
    emoji: "🥢",
  },
];

export const SIMULATOR_SPICES: SimulatorSpice[] = [
  {
    id: "butter-hug",
    name: "Pookie Mild (Butter Hug)",
    hinglishQuote: "No teekha, sirf pyaar aur makkhan!",
    extraCharge: 0,
    heatDots: 1,
  },
  {
    id: "raigarh-monsoon",
    name: "Raigarh Monsoon Masala",
    hinglishQuote: "Balance masala — har family member khush!",
    extraCharge: 25,
    heatDots: 2,
  },
  {
    id: "dragon-breath",
    name: "Aag Laga Do! (Extra Teekha)",
    hinglishQuote: "Ustad ji ka warning: Raita saath rakhna!",
    extraCharge: 45,
    heatDots: 3,
  },
  {
    id: "midnight-tadka",
    name: "Chef's Secret Garlic Tadka Dare",
    hinglishQuote: "Roasted lasoon + Kashmiri mirch blast!",
    extraCharge: 60,
    heatDots: 3,
  },
];

export const SIMULATOR_ADDONS: SimulatorAddon[] = [
  {
    id: "ghee-drizzle",
    name: "Extra Desi Ghee & Charcoal Smoke",
    funnyNote: "Diet kal se shuru karenge!",
    charge: 40,
  },
  {
    id: "nawab-crunch",
    name: "Nawab Saffron & Roasted Cashew Crunch",
    funnyNote: "Royal royal feel aayega!",
    charge: 75,
  },
  {
    id: "protein-bomb",
    name: "Double Tikka / Paneer Overload",
    funnyNote: "Bhookh double? Portion bhi double!",
    charge: 110,
  },
  {
    id: "lollipop-crown",
    name: "Crispy Chicken Lollipop Crown (2 pcs)",
    funnyNote: "Plate par VIP decoration!",
    charge: 95,
  },
  {
    id: "burani-raita",
    name: "Chilled Burani Mint-Raita Peacekeeper",
    funnyNote: "Teekha balance karne ka bodyguard!",
    charge: 45,
  },
];

export interface CustomDishBill {
  basePrice: number;
  spiceCharge: number;
  addonsTotal: number;
  customPrepFee: number;
  grandTotal: number;
}

export function calculateCustomDishBill(
  base: SimulatorBase,
  spice: SimulatorSpice,
  addons: SimulatorAddon[]
): CustomDishBill {
  const addonsTotal = addons.reduce((sum, item) => sum + item.charge, 0);
  const grandTotal =
    base.price + spice.extraCharge + addonsTotal + CUSTOM_KITCHEN_PREP_FEE;

  return {
    basePrice: base.price,
    spiceCharge: spice.extraCharge,
    addonsTotal,
    customPrepFee: CUSTOM_KITCHEN_PREP_FEE,
    grandTotal,
  };
}

export function generateFunnyDishTitle(
  guestAlias: string,
  base: SimulatorBase,
  spice: SimulatorSpice,
  addons: SimulatorAddon[]
): string {
  const cleanGuest = guestAlias.trim() || "Raigarh Foodie";
  const prefix =
    spice.id === "dragon-breath"
      ? "Teekha-Toofan"
      : spice.id === "midnight-tadka"
        ? "Ustad's Secret"
        : addons.some((a) => a.id === "nawab-crunch")
          ? "Nawab-e-Chakradhar"
          : "Aamantran Special";
  return `${cleanGuest}'s ${prefix} ${base.name.split(" ").slice(-2).join(" ")}`;
}
