import { KitchenSimulatorGame } from "@/components/KitchenSimulatorGame";

export const metadata = {
  title: "Chef's Secret Lab · Custom Dish Game",
  description:
    "Play Aamantran's interactive custom dish simulator in Raigarh and invent your own unique biryani, wrap, or wok bowl with transparent separate charges.",
};

export default function KitchenLabPage() {
  return <KitchenSimulatorGame />;
}
