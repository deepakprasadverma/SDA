export default function InternshipsLoading() {
  return (
    <div className="min-h-[70vh] bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-10 animate-pulse">
      <div className="max-w-[1600px] mx-auto space-y-8">
        <div className="space-y-3">
          <div className="h-8 w-80 rounded-xl bg-slate-200" />
          <div className="h-4 w-96 rounded-lg bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3 h-96 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="h-10 rounded-xl bg-slate-100" />
            <div className="h-10 rounded-xl bg-slate-100" />
            <div className="h-10 rounded-xl bg-slate-100" />
          </div>
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="aspect-[16/9] rounded-xl bg-slate-200" />
                <div className="h-5 w-4/5 rounded bg-slate-200" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
