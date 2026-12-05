
import {
  ArrowUpRight,
  ArrowRight,
  Play,
  Sparkles,
  MoveUpRight,
} from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-[#F8F5EF]">
      <div className="pointer-events-none absolute -left-40 top-20 h-[450px] w-[450px] rounded-full bg-[#E9DCCB]/50 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[400px] w-[400px] rounded-full bg-[#DCC8AE]/30 blur-[100px]" />

      <div className="relative mx-auto grid min-h-[760px] max-w-[1440px] items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:px-12 lg:py-20">
        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#D8C9B7] bg-white/60 px-4 py-2.5">
            <Sparkles size={15} className="text-[#A17C50]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#716354]">
              Furniture for modern living
            </span>
          </div>

          <h1 className="max-w-2xl text-[54px] font-semibold leading-[1.02] tracking-[-0.055em] text-[#171411] sm:text-7xl lg:text-[88px]">
            Make room
            <br />
            for <span className="font-normal italic text-[#A17C50]">living.</span>
          </h1>

          <div className="mt-8 flex items-start gap-5">
            <div className="mt-2 h-16 w-[2px] shrink-0 bg-[#A17C50]" />
            <p className="max-w-md text-base leading-8 text-[#777067] sm:text-lg">
              Your home deserves more than furniture. Discover thoughtfully
              designed pieces that bring comfort, character, and timeless
              beauty to every corner.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#featured"
              className="group inline-flex items-center gap-5 rounded-full bg-[#171411] py-2 pl-7 pr-2 text-sm font-semibold text-white shadow-xl shadow-[#171411]/10 transition duration-300 hover:bg-[#A17C50]"
            >
              Explore Collection
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 transition duration-300 group-hover:rotate-45 group-hover:bg-white/25">
                <ArrowUpRight size={19} />
              </span>
            </a>

            <a
              href="#about"
              className="group inline-flex items-center gap-3 px-3 py-3 text-sm font-semibold text-[#39332D] transition hover:text-[#A17C50]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#CFC4B6] transition group-hover:border-[#A17C50] group-hover:bg-[#A17C50] group-hover:text-white">
                <Play size={15} fill="currentColor" />
              </span>
              Discover Fernwood
            </a>
          </div>

          <div className="mt-16 grid max-w-lg grid-cols-3 border-t border-[#DED7CE] pt-7">
            <div>
              <p className="text-2xl font-semibold tracking-tight text-[#171411] sm:text-3xl">
                Quality
              </p>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.13em] text-[#8A8075] sm:text-xs">
                Craftsmanship
              </p>
            </div>

            <div className="border-l border-[#DED7CE] pl-5 sm:pl-8">
              <p className="text-2xl font-semibold tracking-tight text-[#171411] sm:text-3xl">
                Modern
              </p>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.13em] text-[#8A8075] sm:text-xs">
                Design
              </p>
            </div>

            <div className="border-l border-[#DED7CE] pl-5 sm:pl-8">
              <p className="text-2xl font-semibold tracking-tight text-[#171411] sm:text-3xl">
                Comfort
              </p>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.13em] text-[#8A8075] sm:text-xs">
                Everyday living
              </p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[650px] lg:ml-auto">
          <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full border border-[#A17C50]/20 sm:-right-12 sm:-top-12 sm:h-64 sm:w-64" />

          <div className="absolute -bottom-10 -left-10 h-56 w-56 rounded-full bg-[#DCC8AE]/50 blur-[80px]" />

          <div className="relative overflow-hidden rounded-[2rem] rounded-bl-[7rem] bg-[#E9E1D6] shadow-2xl shadow-[#332719]/15">
            <img
              src="https://images.unsplash.com/photo-1783344337131-a7de15e51ad4?auto=format&fit=crop&fm=jpg&q=90&w=2000"
              alt="Elegant modern living room with comfortable furniture"
              className="h-[440px] w-full object-cover transition duration-1000 hover:scale-105 sm:h-[560px] lg:h-[650px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/55 via-transparent to-[#171411]/5" />

            <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-4 py-2.5 text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#D8B58A]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                The Fernwood Collection
              </span>
            </div>

            <div className="absolute bottom-7 left-7 right-7 text-white sm:bottom-10 sm:left-10 sm:right-10">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#E8C9A5]">
                A better way to feel at home
              </p>
              <h2 className="max-w-md text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                Designed around the way you live.
              </h2>
              <div className="mt-6 flex items-center justify-between border-t border-white/30 pt-5">
                <span className="text-xs tracking-wide text-white/80">
                  Comfort meets character.
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 transition hover:bg-white hover:text-[#171411]">
                  <ArrowRight size={18} />
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-7 -left-3 z-10 flex items-center gap-4 rounded-2xl border border-[#E9E1D6] bg-[#FFFEFC] p-4 shadow-xl shadow-[#332719]/10 sm:-left-9 sm:p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0E7DB] text-[#A17C50]">
              <Sparkles size={23} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#171411]">
                Thoughtfully selected
              </p>
              <p className="mt-1 text-xs text-[#8A8075]">
                Made for modern living
              </p>
            </div>
            <MoveUpRight size={17} className="ml-2 text-[#A17C50]" />
          </div>

          <div className="absolute -right-3 top-1/2 hidden -translate-y-1/2 rotate-90 text-[9px] font-bold uppercase tracking-[0.35em] text-[#8A8075] sm:block">
            FERNWOOD — EST. FOR LIVING
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;