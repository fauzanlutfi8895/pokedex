import { Badge } from "@/components/ui/badge";

interface PokemonTypeBadgeProps {
  type: string;
}

/**
 * PokemonTypeBadge — reusable badge to display Pokémon types with color mapping.
 * Keeps color logic isolated and easy to maintain.
 */

const typeColors: Record<string, string> = {
  normal: "bg-gray-400 text-white",
  fire: "bg-red-500 text-white",
  water: "bg-blue-500 text-white",
  grass: "bg-green-500 text-white",
  electric: "bg-yellow-400 text-gray-900",
  ice: "bg-cyan-400 text-gray-900",
  fighting: "bg-orange-700 text-white",
  poison: "bg-purple-500 text-white",
  ground: "bg-yellow-700 text-white",
  flying: "bg-indigo-400 text-white",
  psychic: "bg-pink-500 text-white",
  bug: "bg-lime-500 text-gray-900",
  rock: "bg-stone-500 text-white",
  ghost: "bg-indigo-800 text-white",
  dark: "bg-gray-800 text-white",
  dragon: "bg-indigo-600 text-white",
  steel: "bg-gray-500 text-white",
  fairy: "bg-pink-300 text-gray-900",
};

export const PokemonTypeBadge = ({ type }: PokemonTypeBadgeProps) => {
  const colorClass = typeColors[type.toLowerCase()] || "bg-gray-300 text-black";

  return <Badge className={`${colorClass} rounded-md font-bold capitalize`}>{type}</Badge>;
};

export function getTypeColor(type: string): string {
  return typeColors[type.toLowerCase()] || "#A8A77A"; // default warna normal
}
