export const Loader = () => (
  <div className="hidden lg:block lg:fixed lg:top-1/2 lg:translate-x-[15vh]">
    <div className="w-12 h-12 rounded-full border-[6px] border-red-500 border-t-white border-b-white relative animate-spin">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-5 h-5 bg-white rounded-full border border-gray-700" />
      </div>
    </div>
  </div>
);
