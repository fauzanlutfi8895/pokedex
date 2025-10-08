// src/hooks/usePokemonEvolution.ts
import { useQuery } from "@tanstack/react-query";

export type EvolutionStep = {
  name: string;
  speciesUrl: string;
  min_level?: number | null;
};

export function usePokemonEvolution(speciesUrl?: string) {
  return useQuery<EvolutionStep[]>({
    queryKey: ["pokemon-evolution", speciesUrl],
    queryFn: async () => {
      if (!speciesUrl) return [];

      // 1. Ambil species -> dapatkan evolution_chain.url
      const speciesRes = await fetch(speciesUrl);
      if (!speciesRes.ok) throw new Error("Failed to fetch species");
      const speciesData = await speciesRes.json();
      const evoChainUrl: string | undefined = speciesData?.evolution_chain?.url;
      if (!evoChainUrl) return [];

      // 2. Ambil evolution chain
      const evoRes = await fetch(evoChainUrl);
      if (!evoRes.ok) throw new Error("Failed to fetch evolution chain");
      const evoData = await evoRes.json();

      // 3. Traverse chain -> flatten array of EvolutionStep
      const result: EvolutionStep[] = [];
      function traverse(node: any) {
        if (!node) return;
        result.push({
          name: node.species.name,
          speciesUrl: node.species.url,
          min_level: node.evolution_details?.[0]?.min_level ?? null,
        });
        if (Array.isArray(node.evolves_to)) {
          node.evolves_to.forEach((child: any) => traverse(child));
        }
      }
      traverse(evoData.chain);
      return result;
    },
    enabled: !!speciesUrl,
    staleTime: 1000 * 60 * 10, // 10 menit cache
    refetchOnWindowFocus: false,
  });
}
