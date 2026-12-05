
import { ArrowRight, Check } from "lucide-react";

function AboutSection() {
  const values = [
    "Thoughtfully selected furniture",
    "Quality craftsmanship and lasting comfort",
    "Timeless designs for modern living",
  ];

  return (
    <section
      id="about"
      className="overflow-hidden bg-[#F8F5EF] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-16 lg:grid-cols-2 lg:gap-24">
        <div className="relative">
          <div className="absolute -left-8 -top-8 h-40 w-40 border border-[#D8C8B5]" />

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
              alt="Warm modern living room with elegant furniture"
              className="h-[420px] w-full object-cover sm:h-[560px]"
            />

            <div className="absolute bottom-0 left-0 bg-[#171411] px-7 py-6 sm:px-9 sm:py-8">
              <p className="text-3xl font-bold tracking-wider text-white">
                FERNWOOD<span className="text-[#C49A6C]">.</span>
              </p>
              <p className="mt-2 text-[10px] font-semibold tracking-[0.25em] text-[#C8C0B6]">
                FURNITURE FOR MODERN LIVING
              </p>
            </div>
          </div>

          <div className="absolute -bottom-8 -right-4 -z-0 h-32 w-32 bg-[#E9DFD2] sm:-right-8 sm:h-40 sm:w-40" />
        </div>

        <div className="relative z-10">
          <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
            <span className="h-px w-9 bg-[#A17C50]" />
            The Fernwood Story
          </p>

          <h2 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-[#171411] sm:text-5xl lg:text-6xl">
            More than furniture.
            <span className="mt-2 block font-normal italic text-[#A17C50]">
              A feeling of home.
            </span>
          </h2>

          <p className="mt-7 max-w-xl text-base leading-8 text-[#71685E]">
            At Fernwood, we believe furniture should do more than fill a
            room. It should bring comfort, express your personality, and
            make everyday moments feel special.
          </p>

          <p className="mt-4 max-w-xl text-base leading-8 text-[#71685E]">
            We bring together thoughtful design, quality craftsmanship,
            and timeless style to help you create spaces that feel
            uniquely yours.
          </p>

          <div className="my-9 h-px max-w-xl bg-[#DED5CA]" />

          <div className="space-y-5">
            {values.map((item) => (
              <div key={item} className="flex items-center gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E9DFD2]">
                  <Check size={15} className="text-[#A17C50]" />
                </span>
                <span className="text-sm font-medium text-[#514A42]">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <a
            href="#categories"
            className="group mt-10 inline-flex items-center gap-3 rounded-full bg-[#171411] px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-[#A17C50]"
          >
            Explore Our Furniture
            <ArrowRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;