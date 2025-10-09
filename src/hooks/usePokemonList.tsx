import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import axios from "axios";

const PAGE_LIMIT = 24;

/**
 * 🔹 Ambil halaman Pokémon untuk infinite scroll
 */
const fetchPokemonsPage = async ({ pageParam = 0 }) => {
  const res = await axios.get(
    `https://pokeapi.co/api/v2/pokemon?offset=${pageParam}&limit=${PAGE_LIMIT}`
  );
  return res.data;
};

/**
 * 🔹 Ambil semua Pokémon sekaligus (limit=1025)
 *    → hanya dilakukan 1 kali di awal aplikasi
 */
const getAllPokemons = async () => {
  const res = await axios.get("https://pokeapi.co/api/v2/pokemon?limit=1025");
  return res.data.results; // array berisi { name, url }
};

/**
 * 🧩 Hook: Infinite Scroll List Pokémon
 * - aktif hanya jika `enabled = true`
 */
export const usePokemonList = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useInfiniteQuery({
    queryKey: ["pokemons"],
    queryFn: fetchPokemonsPage,
    getNextPageParam: lastPage => {
      if (!lastPage.next) return undefined;
      return parseInt(new URL(lastPage.next).searchParams.get("offset") || "0");
    },
    staleTime: 1000 * 60 * 10, // 10 menit
    initialPageParam: 0,
    enabled,
  });

/**
 * 🧩 Hook: Semua Pokémon (untuk fitur pencarian cepat)
 * - hanya fetch sekali di awal
 */
export const useAllPokemonNames = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: ["all-pokemon-names"],
    queryFn: getAllPokemons,
    staleTime: 1000 * 60 * 60 * 24, // 24 jam cache
    refetchOnWindowFocus: false,
    enabled,
  });
