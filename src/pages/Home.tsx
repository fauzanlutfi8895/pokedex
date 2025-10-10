import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { usePokemonList, useAllPokemonNames } from "../hooks/usePokemonList";
import { PokemonCard } from "../components/PokemonCard";
import { PokemonDetailSheet } from "../components/PokemonDetailSheet";
import { SearchBar } from "../components/SearchBar";
import { Loader } from "../components/Loader";
import { useIsMobile } from "@/hooks/useIsMobile";
import { getTypeColor } from "@/components/PokemonTypeBadge";
import { usePokemonDetail } from "@/hooks/usePokemonDetail";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";

interface PokemonListItem {
  name: string;
  url: string;
}
interface PokemonType {
  type: { name: string };
}
interface PokemonDetail {
  id: number;
  name: string;
  types: PokemonType[];
}

const slideVariants: Variants = {
  hidden: { opacity: 1, y: "100%" },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 25,
      stiffness: 300,
    },
  },
  exit: {
    opacity: 0,
    y: "100%",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 200,
    },
  },
};

export default function Home() {
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const isMobile = useIsMobile();
  const isMobileCard = useIsMobile(640);
  const isSearching = query.trim().length > 1;

  // 🔹 Fetch semua Pokémon (sekali saja di awal)
  const { data: allPokemons, isLoading: isAllLoading } = useAllPokemonNames({ enabled: true });

  // 🔹 Fetch infinite scroll (aktif hanya saat tidak search)
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = usePokemonList({
    enabled: !isSearching,
  });

  // 🔹 Fetch detail Pokémon yang dipilih
  const { data: selectedPokemon } = usePokemonDetail(selected ?? undefined, {
    enabled: !!selected,
  });

  // 🔹 Tentukan daftar Pokémon yang tampil
  const filteredPokemons = isSearching ? (allPokemons ?? []).filter((p: PokemonListItem) => p.name.toLowerCase().includes(query.toLowerCase())) : data?.pages.flatMap(page => page.results) ?? [];

  const bgColor = (selectedPokemon as PokemonDetail)?.types?.[0]?.type?.name ? getTypeColor((selectedPokemon as PokemonDetail).types[0].type.name) : "white";

  const parentRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(isMobileCard ? 2 : 3); // default minimal 3

  const CARD_WIDTH = 120;
  const CARD_HEIGHT = 200;
  const GRID_GAP = 20;
  const MAX_COLUMNS = 3;

  // Hitung columnCount berdasarkan lebar container
  const calculateColumnCount = (width: number) => {
    if (isMobileCard) return 2;
    const cols = Math.floor((width + GRID_GAP) / (CARD_WIDTH + GRID_GAP));
    return Math.max(1, Math.min(MAX_COLUMNS, cols));
  };

  // Update columnCount setelah mount dan saat resize
  useEffect(() => {
    const updateColumnCount = () => {
      if (parentRef.current) {
        const width = parentRef.current.offsetWidth;
        setColumnCount(calculateColumnCount(width));
      }
    };

    updateColumnCount(); // panggil saat mount
    window.addEventListener("resize", updateColumnCount);
    return () => window.removeEventListener("resize", updateColumnCount);
  }, [isMobile, isMobileCard]);

  // Row count
  const rowCount = Math.ceil(filteredPokemons.length / columnCount);

  // Virtualizer rebuild saat rowCount berubah
  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => CARD_HEIGHT + GRID_GAP,
    overscan: 1,
  });

  useLockBodyScroll(isMobile && !!selected);

  // 🔸 Infinite scroll (aktif hanya saat tidak search)
  useEffect(() => {
    if (isSearching) return;
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isSearching, hasNextPage, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    if (allPokemons && !isAllLoading) {
      setTimeout(() => setIsInitialLoading(false), 300); // beri sedikit delay untuk smoothness
    }
  }, [allPokemons, isAllLoading]);

  useEffect(() => {
    const loader = document.getElementById("initial-loading");
    if (!loader) return;

    loader.animate([{ transform: "translateY(0%)" }, { transform: "translateY(-100%)", opacity: 0 }], { duration: 500, easing: "ease-in-out" });

    setTimeout(() => loader.remove(), 500);
  }, []);

  if (isAllLoading || status === "pending") return <Loader />;
  if (status === "error") return <div>Error loading Pokémon.</div>;

  return (
    <div className="max-w-screen-xl mx-auto p-4 font-outfit">
      {/* Loading Screen Awal */}
      <AnimatePresence>
        {isInitialLoading && (
          <motion.div key="initial-loading" initial={{ opacity: 1, y: 0 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: "-100%", transition: { duration: 0.5, ease: "easeInOut" } }} className="fixed inset-0 bg-white z-[9999] flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-[6px] border-red-500 border-t-white border-b-white relative animate-spin">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-5 h-5 bg-white rounded-full border border-gray-700" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🔍 Search Bar */}
      <div className="max-w-screen-sm mb-6">
        <SearchBar query={query} setQuery={setQuery} />
      </div>

      {/* 🔹 Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-20">
        {/* 🔸 List Pokémon */}
        <div ref={parentRef} className="lg:col-span-2">
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map(virtualRow => {
              const startIndex = virtualRow.index * columnCount;
              const rowItems = filteredPokemons.slice(startIndex, startIndex + columnCount);
              return (
                <div
                  key={virtualRow.key}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                    position: "absolute",
                    display: "grid",
                    gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                    gap: GRID_GAP,
                    width: "100%",
                  }}
                >
                  {rowItems.map((p: any) => (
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
              );
            })}
          </div>
        </div>

        {/* 🔸 Detail Panel */}
        <div className="relative">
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
          {/* Overlay mobile */}
          <AnimatePresence mode="wait">{(selected || isClosing) && isMobile && <motion.div key="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className={`fixed inset-0 ${bgColor} z-40`} />}</AnimatePresence>

          {/* Detail panel */}
          <AnimatePresence mode="wait">
            {selected && !isClosing && (
              <motion.div key={selected} variants={slideVariants} initial="hidden" animate="enter" exit="exit" className={`${isMobile ? "fixed inset-0 w-full h-full z-50 rounded-none top-36" : "fixed h-full w-80 rounded-2xl shadow-inner px-4 flex flex-col items-center justify-center"} bg-white`} onAnimationStart={() => setLoading(true)} onAnimationComplete={() => setLoading(false)}>
                {isMobile && (
                  <button
                    onClick={() => {
                      setSelected(null);
                      setIsClosing(false);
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

            {/* Placeholder */}
            {!hasInteracted && !selected && !isClosing && !isMobile && (
              <motion.div key="placeholder" variants={slideVariants} initial="hidden" animate="enter" exit="exit" className="fixed h-full w-80 rounded-2xl shadow-inner px-4 flex flex-col items-center justify-center bg-white">
                <div className="absolute -top-24">
                  <img src="../../Pokeball.png" width={125} alt="Bola pokemon" height={192} style={{ imageRendering: "pixelated", scale: 0.7 }} />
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
