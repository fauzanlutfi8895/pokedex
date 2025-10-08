import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchPokemons = async ({ pageParam = 0 }) => {
  const response = await axios.get(`https://pokeapi.co/api/v2/pokemon?offset=${pageParam}&limit=24`);
  return response.data;
};

export const usePokemonList = () => {
  return useInfiniteQuery({
    queryKey: ["pokemons"],
    queryFn: fetchPokemons,
    getNextPageParam: lastPage => {
      const next = lastPage.next;
      if (!next) return undefined;
      return parseInt(new URL(next).searchParams.get("offset") || "0");
    },
    staleTime: 1000 * 60 * 10, // Cache 10 menit
    gcTime: 1000 * 60 * 60,
    initialPageParam: 0, // Garbage collect 1 jam
  });
};
