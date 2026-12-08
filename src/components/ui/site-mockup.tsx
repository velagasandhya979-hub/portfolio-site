/**
 * Hero illustration: a stylised website with a small chatbot panel on top,
 * drawn with plain shapes in the site palette. It is generic artwork, not a
 * client project (the caption beside it says so). Hidden from assistive tech.
 */
export function SiteMockup() {
  return (
    <div aria-hidden="true" className="relative pb-8 pl-4 sm:pl-8">
      {/* Flat offset block behind the window gives depth without a shadow. */}
      <div className="absolute bottom-0 right-[-0.75rem] top-6 w-[92%] rounded-2xl bg-mist" />

      <div className="relative overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex items-center gap-2 border-b border-line bg-mist px-4 py-3">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="ml-3 h-5 flex-1 rounded bg-white" />
        </div>

        <div className="p-5 sm:p-7">
          {/* Page header */}
          <div className="flex items-center justify-between">
            <span className="size-6 rounded-md bg-navy" />
            <span className="flex items-center gap-3">
              <span className="h-1.5 w-8 rounded-full bg-line" />
              <span className="h-1.5 w-8 rounded-full bg-line" />
              <span className="h-1.5 w-8 rounded-full bg-line" />
              <span className="h-6 w-16 rounded-md bg-blue" />
            </span>
          </div>

          {/* Hero block */}
          <div className="mt-8 grid grid-cols-5 gap-5">
            <div className="col-span-3">
              <span className="block h-3.5 w-full rounded-full bg-navy" />
              <span className="mt-2.5 block h-3.5 w-9/12 rounded-full bg-navy" />
              <span className="mt-5 block h-1.5 w-full rounded-full bg-line" />
              <span className="mt-2 block h-1.5 w-10/12 rounded-full bg-line" />
              <span className="mt-6 block h-8 w-28 rounded-md bg-blue" />
            </div>
            <div className="relative col-span-2 aspect-[4/5] overflow-hidden rounded-lg bg-mist">
              <span className="absolute right-3 top-3 size-8 rounded-full bg-amber" />
              <span className="absolute inset-x-0 bottom-0 h-[55%] rounded-t-[2rem] bg-navy" />
              <span className="absolute bottom-0 left-3 h-[38%] w-[34%] rounded-t-xl bg-blue" />
            </div>
          </div>

          {/* Feature row */}
          <div className="mt-7 grid grid-cols-3 gap-4">
            {[0, 1, 2].map((n) => (
              <div key={n}>
                <span className="block h-1 w-6 rounded-full bg-blue" />
                <span className="mt-3 block h-1.5 w-full rounded-full bg-navy" />
                <span className="mt-2 block h-1.5 w-8/12 rounded-full bg-line" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chatbot panel */}
      <div className="absolute bottom-0 left-0 w-52 rounded-xl border border-line bg-white p-4 sm:w-60">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-amber" />
          <span className="h-1.5 w-16 rounded-full bg-navy" />
        </div>
        <div className="mt-4 rounded-lg rounded-tl-none bg-mist px-3 py-2.5 text-[0.7rem] font-semibold leading-snug text-navy">
          Hi, how can I help?
        </div>
        <div className="ml-auto mt-2 w-3/4 rounded-lg rounded-tr-none bg-navy px-3 py-2.5">
          <span className="block h-1.5 w-full rounded-full bg-white" />
        </div>
        <div className="mt-4 flex items-center gap-2">
          <span className="h-7 flex-1 rounded-md border border-line" />
          <span className="size-7 rounded-md bg-blue" />
        </div>
      </div>
    </div>
  );
}
