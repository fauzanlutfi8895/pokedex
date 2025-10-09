import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

interface PokemonDetail {
  id: number;
  name: string;
  species: {
    name: string;
    url: string;
  };
  sprites: any;
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  types: [];
  height: number;
  weight: number;
  abilities: [];

  // tambahkan properti lain jika dibutuhkan
}

export const usePokemonDetail = (name?: string, options?: any) => {
  const queryClient = useQueryClient();

  const fetchDetail = async (name: string): Promise<PokemonDetail> => {
    const response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${name}`);
    return response.data;
  };

  const prefetch = async (name: string) => {
    await queryClient.prefetchQuery({
      queryKey: ["pokemon", name],
      queryFn: () => fetchDetail(name),
      staleTime: 1000 * 60 * 10,
    });
  };

  const query = useQuery<PokemonDetail>({
    queryKey: ["pokemon", name],
    queryFn: () => fetchDetail(name!),
    enabled: !!name,
    ...options, // ✅ biarkan opsi tambahan dari luar (misalnya enabled)
    staleTime: 1000 * 60 * 10,
  });

  return { ...query, prefetch };
};
