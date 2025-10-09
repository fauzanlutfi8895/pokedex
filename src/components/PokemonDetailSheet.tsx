import { usePokemonEvolution } from "@/hooks/usePokemonEvolution";
import { usePokemonDetail } from "../hooks/usePokemonDetail";
import { PokemonTypeBadge } from "./PokemonTypeBadge";
import { usePokemonSpecies } from "@/hooks/usePokemonSpecies";

interface PokemonDetailSheetProps {
  name: string | null;
}

type EvoStep = { name: string; speciesUrl: string; min_level?: number | null };

function getIdFromSpeciesUrl(url?: string): number | null {
  if (!url) return null;
  const parts = url.split("/").filter(Boolean);
  const idStr = parts[parts.length - 1];
  const id = Number(idStr);
  return Number.isFinite(id) ? id : null;
}

interface BoxProps {
  label?: string;
  value?: string;
}

const StatBox = ({ label, value }: BoxProps) => (
  <div className="flex flex-col items-center w-full px-2 py-2 rounded-xl">
    <p className="font-bold text-sm pb-2">{label}</p>
    <p className="bg-gray-100 rounded-full text-[14px] font-normal w-full text-gray-900 dark:text-white px-3 py-1">{value}</p>
  </div>
);

const AblityBox = ({ value }: BoxProps) => (
  <div className="flex flex-col items-center w-full px-2 py-2 rounded-xl">
    <p className="bg-gray-100 rounded-full text-[14px] capitalize font-normal w-full text-gray-900 dark:text-white px-3 py-1">{value}</p>
  </div>
);

export const PokemonDetailSheet = ({ name }: PokemonDetailSheetProps) => {
  const { data: pokemon, isLoading } = usePokemonDetail(name || undefined);
  const { data: evolution } = usePokemonEvolution(pokemon?.species?.url);
  const { data: species } = usePokemonSpecies(name || undefined);

  if (isLoading || !pokemon)
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading...</p>
      </div>
    );

  // Hitung total base stats
  const totalStats = pokemon.stats?.reduce((sum: number, s: any) => sum + s.base_stat, 0);

  //Untuk gambar gif atau official
  const animatedSprite = pokemon.sprites?.versions?.["generation-v"]?.["black-white"]?.animated?.front_default;
  const officialArt = pokemon.sprites?.other?.["official-artwork"]?.front_default;
  const defaultSprite = pokemon.sprites?.front_default;

  // Pilih gambar
  const imageSrc = animatedSprite || officialArt || defaultSprite;

  // Tentukan scale
  const scale = animatedSprite ? 2 : 1;

  return (
    <div className="relative w-full h-full flex flex-col items-center text-center">
      {/* 🔹 Sprite utama */}
      <div className="flex items-end justify-center w-40 h-40 overflow-visible -mt-32">
        <img
          src={imageSrc}
          alt={pokemon.name}
          style={{
            imageRendering: "pixelated",
            transformOrigin: "bottom center",
            scale
          }}
        />
      </div>

      {/* 🔹 Nama */}
      <div className="pt-2">
        <h2 className="text-2xl font-bold capitalize">{pokemon.name}</h2>

        {/* Type Badge */}
        <div className="mt-2 flex gap-2 text-center justify-center">
          {pokemon.types?.map((t: any) => (
            <PokemonTypeBadge key={t.type.name} type={t.type.name} />
          ))}
        </div>

        {/* Pokedex Entry */}
        {species && (
          <div className="mt-5 text-center">
            <h3 className="font-bold text-gray-800 dark:text-gray-200">Pokedex Entry</h3>
            <p className="text-gray-400 font-[500] text-[14px]">{species.flavor_text}</p>
          </div>
        )}

        {/* Height & Weight */}
        <div className="mt-3 flex justify-around text-center">
          <StatBox label="Height" value={`${(pokemon.height / 10).toFixed(1)}m`} />
          <StatBox label="Weight" value={`${(pokemon.weight / 10).toFixed(1)}kg`} />
        </div>

        {/* Abilities */}
        <div className="mt-2 text-center">
          <h3 className="font-bold text-gray-800 dark:text-gray-200">Abilities</h3>
          <div className="flex justify-around text-center">
            {pokemon.abilities?.map((a: any) => (
              <AblityBox key={a.ability.name} value={`${a.ability.name}`} />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-2 w-full">
          <h3 className="font-bold text-gray-800 dark:text-gray-200 text-center">Stats</h3>
          <div className="flex flex-wrap justify-center items-end gap-3 mt-2">
            {[
              { name: "HP", value: pokemon.stats[0].base_stat, color: "bg-red-500" },
              { name: "ATK", value: pokemon.stats[1].base_stat, color: "bg-orange-400" },
              { name: "DEF", value: pokemon.stats[2].base_stat, color: "bg-yellow-400" },
              { name: "SpA", value: pokemon.stats[3].base_stat, color: "bg-sky-400" },
              { name: "SpD", value: pokemon.stats[4].base_stat, color: "bg-green-400" },
              { name: "SPD", value: pokemon.stats[5].base_stat, color: "bg-pink-400" },
              { name: "TOT", value: totalStats, color: "bg-blue-500" },
            ].map(stat => (
              <div key={stat.name} className={`flex flex-col items-center rounded-[30px] ${stat.name === "TOT" ? "bg-[#88aaea]" : "bg-gray-100"}`}>
                <div className={`flex flex-col items-center justify-center rounded-full ${stat.color} text-white font-bold w-6 h-6 shadow-sm`}>
                  <span className="text-[10px]">{stat.name}</span>
                </div>
                <p className="mt-1 text-[12px] font-bold text-gray-900 dark:text-gray-200">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Evolution */}
        <h3 className="font-bold text-gray-800 dark:text-gray-200 text-center m-1 pt-2">Evolution</h3>
        {evolution && evolution.length > 0 && (
          <div className="mt-3 flex items-center justify-center gap-6">
            {evolution.map((evo: EvoStep) => {
              const evoId = getIdFromSpeciesUrl(evo.speciesUrl);

              // jika ini Pokémon saat ini, gunakan sprite dari `pokemon.sprites` (preserve artwork / animation)
              const isCurrent = evo.name === pokemon.name;

              const imgSrc = isCurrent
                ? // prioritas: animated -> official-artwork -> front_default
                  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${evoId}.png`
                : // untuk lain, gunakan official-artwork jika ada id, fallback ke pixel sprite
                evoId
                ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${evoId}.png`
                : "";

              return (
                <div key={evo.name} className="relative flex flex-col items-center">
                  <div className="hover:bg-gray-100 rounded-xl p-1">
                    <img src={imgSrc} alt={evo.name} style={{ imageRendering: "pixelated" }} className="w-16 h-16 object-contain drop-shadow-md" />
                  </div>

                  {/* badge di pojok atas atau overlay kecil - contoh: badge di bawah gambar */}
                  {evo.min_level ? <span className="mt-1 text-xs text-gray-500">Lv. {evo.min_level}</span> : <span className="mt-1 text-xs text-gray-400">—</span>}

                  <p className="capitalize text-sm mt-1">{evo.name}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
