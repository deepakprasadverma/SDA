export default function DashboardLoading() {
  return (
    <div className="min-h-[70vh] bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-10 animate-pulse">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="h-28 rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 w-36 rounded-xl bg-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-80 rounded-2xl border border-slate-200 bg-white" />
          <div className="lg:col-span-8 h-96 rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}
