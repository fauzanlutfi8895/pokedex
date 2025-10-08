interface SearchBarProps {
  query: string;
  setQuery: (q: string) => void;
}

export const SearchBar = ({ query, setQuery }: SearchBarProps) => (
  <div className="flex justify-start mb-6 w-full">
    <input
      type="text"
      placeholder="Search Pokémon..."
      value={query}
      onChange={(e) => setQuery(e.target.value.toLowerCase())}
      className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none bg-white "
    />
  </div>
);
