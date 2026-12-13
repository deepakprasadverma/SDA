export default function Loading() {
  return (
    <div className="min-h-[70vh] bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-10 animate-pulse">
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-48 rounded-full bg-blue-100" />
            <div className="h-12 w-full max-w-xl rounded-2xl bg-slate-200" />
            <div className="h-12 w-4/5 rounded-2xl bg-slate-200" />
            <div className="h-16 w-full max-w-lg rounded-xl bg-slate-100" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-44 rounded-xl bg-blue-200" />
              <div className="h-12 w-36 rounded-xl bg-slate-200" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] w-full rounded-3xl bg-slate-200" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl bg-slate-200" />
              <div className="h-5 w-3/4 rounded-lg bg-slate-200" />
              <div className="h-4 w-1/2 rounded-lg bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
