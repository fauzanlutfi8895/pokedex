import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { usePokemonList } from "../hooks/usePokemonList";
import { PokemonCard } from "../components/PokemonCard";
import { PokemonDetailSheet } from "../components/PokemonDetailSheet";
import { SearchBar } from "../components/SearchBar";
import { Loader } from "../components/Loader";
import { useIsMobile } from "@/hooks/useIsMobile";
import { getTypeColor } from "@/components/PokemonTypeBadge";
import { usePokemonDetail } from "@/hooks/usePokemonDetail";

const slideVariants: Variants = {
  hidden: { opacity: 1, y: "100%" }, // posisi awal (di bawah)
  enter: { opacity: 1, y: 0, transition: { duration: 0.5 } }, // posisi final
  exit: { opacity: 0, y: "100%", transition: { duration: 0.5 } },
};

export default function Home() {
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const isMobile = useIsMobile();

  //untuk hook detail pokemon
  const { data: selectedPokemon } = usePokemonDetail(selected || undefined);

  //Untuk Tampilan Loading
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  //Untuk placeholder
  const [hasInteracted, setHasInteracted] = useState(false);

  const handleStart = () => setLoading(true);
  const handleEnd = () => setLoading(false);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = usePokemonList();

  if (status === "pending") return <Loader />;
  if (status === "error") return <div>Error loading Pokémon.</div>;

  const pokemons = data?.pages.flatMap(p => p.results) || [];
  const filtered = pokemons.filter(p => p.name.includes(query));

  const bgColor = selectedPokemon?.types?.[0]?.type?.name ? getTypeColor(selectedPokemon.types[0].type.name) : "white";

  return (
    <div className="max-w-screen-xl mx-auto p-4 font-outfit">
      <div className="max-w-screen-sm justify-start">
        <SearchBar query={query} setQuery={setQuery} />
      </div>

      {/* 🔹 Layout utama: 2 kolom (2/3 list + 1/3 detail) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-20">
        {/* 🔸 Kiri: List Pokémon (2 kolom = 2/3 lebar) */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-16">
            {filtered.map((p: any) => (
              <PokemonCard
                key={p.name}
                url={p.url}
                name={p.name}
                onClick={() => {
                  setSelected(p.name);
                  setHasInteracted(true);
                }}
              />
            ))}
          </div>

          {hasNextPage && (
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="mx-auto mt-6 block bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700">
              {isFetchingNextPage ? "Loading..." : "Load More"}
            </button>
          )}
        </div>

        {/* 🔸 Kanan: Panel Detail */}
        <div className="relative ">
          {/* 🔹 Spinner di belakang panel, efek urutan membuat fixed seolah bergantung relative */}
          {loading && (
            <div className="hidden lg:block lg:fixed lg:top-1/2 lg:translate-x-[15vh]">
              <div className="w-12 h-12 rounded-full border-[6px] border-red-500 border-t-white border-b-white relative animate-spin">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 bg-white rounded-full border border-gray-700" />
                </div>
              </div>
            </div>
          )}
          <AnimatePresence mode="wait">
            {(selected || isClosing) && isMobile && (
              // 🔹 Overlay background saat mobile
              <motion.div key="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className={`fixed inset-0 ${bgColor} z-40`} />
            )}
          </AnimatePresence>
          <AnimatePresence mode="wait">
            {selected && !isClosing && (
              <motion.div key={selected} variants={slideVariants} initial="hidden" animate="enter" exit="exit" className={`${isMobile ? "fixed inset-0 w-full h-full z-50 rounded-none top-36" : "fixed h-full w-80 rounded-2xl shadow-inner px-4 flex flex-col items-center justify-center"} bg-white`} onAnimationStart={handleStart} onAnimationComplete={handleEnd}>
                {/* ❌ Tombol Close */}
                {isMobile && (
                  <button
                    onClick={() => {
                      setSelected(null);
                      setIsClosing(false);
                      // 300ms = sama seperti transition overlay
                    }}
                    className="absolute cursor-pointer top-3 right-3 bg-white/60 hover:bg-white/80 backdrop-blur-sm rounded-full z-50 p-2 shadow-md transition"
                    aria-label="Close"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                <PokemonDetailSheet key={selected} name={selected} />
              </motion.div>
            )}
            {!hasInteracted && !selected && !isClosing &&!isMobile && (
              <motion.div key="placeholder" variants={slideVariants} initial="hidden" animate="enter" exit="exit" className={`${isMobile ? "fixed inset-0 w-full h-full z-50 rounded-none top-36" : "fixed h-full w-80 rounded-2xl shadow-inner px-4 "} flex flex-col items-center justify-center bg-white`} onAnimationStart={handleStart} onAnimationComplete={handleEnd}>
                <div className="absolute left-15 top-0 -mt-20">
                  <img src="../../Pokeball.png" width={100} height={100} style={{ imageRendering: "pixelated" }} />
                </div>
                Select a Pokémon to view details
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
