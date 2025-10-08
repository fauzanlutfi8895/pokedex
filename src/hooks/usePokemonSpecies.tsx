import { useQuery } from "@tanstack/react-query";

export const usePokemonSpecies = (nameOrId?: string) => {
  return useQuery({
    queryKey: ["pokemon-species", nameOrId],
    queryFn: async () => {
      if (!nameOrId) return null;
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${nameOrId}`);
      if (!res.ok) throw new Error("Failed to fetch Pokémon species");
      const data = await res.json();

      // Ambil flavor_text berbahasa Inggris
      const englishEntry = data.flavor_text_entries.find(
        (entry: any) => entry.language.name === "en"
      );

      return {
        flavor_text: englishEntry
          ? englishEntry.flavor_text.replace(/\f|\n/g, " ") // Bersihkan karakter spesial
          : "No description available.",
        ...data,
      };
    },
    enabled: !!nameOrId,
    staleTime: 1000 * 60 * 5, // Cache 5 menit
  });
};
