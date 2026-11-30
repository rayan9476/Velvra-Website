export default function OrdersLoading() {
  return (
    <div className="space-y-6">
      {/* Skeleton Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2DBD0] pb-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-11 w-28 bg-white border border-[#E2DBD0] rounded-[2px] animate-pulse"
          />
        ))}
      </div>

      {/* Skeleton Order Cards */}
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white border border-[#E2DBD0] rounded-[2px] p-6 space-y-5 animate-pulse"
          >
            <div className="flex justify-between items-center pb-4 border-b border-[#E2DBD0]">
              <div className="space-y-2">
                <div className="h-5 w-44 bg-[#EBE5DC] rounded" />
                <div className="h-4 w-32 bg-[#EBE5DC] rounded" />
              </div>
              <div className="h-8 w-24 bg-[#EBE5DC] rounded" />
            </div>

            <div className="flex justify-between items-center">
              <div className="h-4 w-36 bg-[#EBE5DC] rounded" />
              <div className="h-5 w-28 bg-[#EBE5DC] rounded" />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 bg-[#EBE5DC] rounded-[2px]" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-48 bg-[#EBE5DC] rounded" />
                  <div className="h-3 w-32 bg-[#EBE5DC] rounded" />
                </div>
                <div className="h-4 w-20 bg-[#EBE5DC] rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
