import { Card } from "@/components/ui/card";
import { usePokemonDetail } from "../hooks/usePokemonDetail";
import { useEffect } from "react";
import { PokemonTypeBadge } from "./PokemonTypeBadge";

interface PokemonCardProps {
  name: string;
  url: string;
  onClick: () => void;
}

export const PokemonCard = ({ name, url, onClick }: PokemonCardProps) => {
  const { prefetch, data: pokemon } = usePokemonDetail(name || undefined);

  // ID diambil langsung dari name, bukan URL
  const pokemonId = url.split("/").filter(Boolean).pop();
  const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`;

  // ✅ Prefetch saat pertama kali render (agar tipe muncul cepat)
  useEffect(() => {
    prefetch(name);
  }, [name, prefetch]);

  return (
    <Card onMouseEnter={() => prefetch(name)} onClick={onClick} className="group cursor-pointer shadow-lg hover:border-gray-400 transition rounded-2xl p-4 flex flex-col items-center text-center relative overflow-visible">
      <div className="relative w-full flex justify-center">
        <img src={imageUrl} alt={name} className="w-24 h-24 object-contain absolute -top-16 drop-shadow-md transition-transform duration-100 group-hover:scale-110" style={{ imageRendering: "pixelated" }} />
      </div>

      <div className="pt-8">
        <h3 className="font-bold capitalize text-lg">{name}</h3>
        {!pokemon?.types ? (
          <div className="flex gap-2 mt-2 flex-wrap justify-center">
            <div className="h-5 w-12 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-full" />
            <div className="h-5 w-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-full" />
          </div>
        ) : (
          <div className="flex gap-2 mt-3 flex-wrap justify-center">
            {pokemon.types.map((t: any) => (
              <PokemonTypeBadge key={t.type.name} type={t.type.name} />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
