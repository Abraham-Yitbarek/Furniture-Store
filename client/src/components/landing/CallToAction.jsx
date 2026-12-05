
import { ArrowUpRight, ArrowRight } from "lucide-react";

function CallToAction() {
  return (
    <section className="relative isolate overflow-hidden bg-[#171411] px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full border border-white/[0.07]" />
      <div className="pointer-events-none absolute -right-16 -top-24 h-[360px] w-[360px] rounded-full border border-white/[0.07]" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-[450px] w-[450px] rounded-full border border-[#C49A6C]/15" />

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="mb-7 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em] text-[#C49A6C]">
          <span className="h-px w-8 bg-[#C49A6C]" />
          Make Yourself at Home
          <span className="h-px w-8 bg-[#C49A6C]" />
        </p>

        <h2 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Your home deserves
          <span className="mt-2 block font-normal italic text-[#C49A6C]">
            something beautiful.
          </span>
        </h2>

        <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-[#C8C0B6] sm:text-lg">
          Discover furniture that brings comfort, beauty, and personality
          into every corner of your home. Find the pieces that make your
          space feel like yours.
        </p>

        <a
          href="#categories"
          className="group mt-11 inline-flex items-center gap-4 rounded-full bg-[#A17C50] px-8 py-4 text-sm font-bold text-white transition duration-300 hover:bg-[#C49A6C]"
        >
          Explore Our Collection
          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </a>

        <div className="mx-auto mt-16 flex max-w-md items-center justify-center gap-5">
          <span className="h-px flex-1 bg-white/15" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/40">
            FERNWOOD
          </span>
          <span className="h-px flex-1 bg-white/15" />
        </div>
      </div>
    </section>
  );
}

export default CallToAction;