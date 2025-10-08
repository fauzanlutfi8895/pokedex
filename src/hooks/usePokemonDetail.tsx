import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export const usePokemonDetail = (name?: string) => {
  const queryClient = useQueryClient();

  const fetchDetail = async (name: string) => {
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

  const query = useQuery({
    queryKey: ["pokemon", name],
    queryFn: () => fetchDetail(name!),
    enabled: !!name,
    staleTime: 1000 * 60 * 10,
  });

  return { ...query, prefetch };
};
