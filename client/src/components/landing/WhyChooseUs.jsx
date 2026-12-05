
import { ArrowUpRight } from "lucide-react";

const features = [
  {
    number: "01",
    title: "Quality Craftsmanship",
    description: "Carefully selected furniture with attention to every detail.",
    image:
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "02",
    title: "Modern Designs",
    description: "Timeless pieces that bring character to your living space.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "03",
    title: "Everyday Comfort",
    description: "Comfortable furniture made for the moments that matter.",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "04",
    title: "Customer Care",
    description: "A thoughtful and enjoyable furniture shopping experience.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
  },
];

function WhyChooseUs() {
  return (
    <section className="bg-white px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_0.6fr] lg:items-end">
          <div>
            <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              <span className="h-px w-9 bg-[#A17C50]" />
              The Fernwood Difference
            </p>

            <h2 className="max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight text-[#171411] sm:text-5xl lg:text-6xl">
              The details make
              <span className="block font-normal italic text-[#A17C50]">
                all the difference.
              </span>
            </h2>
          </div>

          <div className="lg:pb-2">
            <p className="max-w-md text-base leading-8 text-[#71685E]">
              A beautiful home is built around the things that matter.
              Discover the thoughtful details behind the Fernwood
              experience.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="group relative h-[430px] overflow-hidden bg-[#171411]"
            >
              <img
                src={feature.image}
                alt={feature.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10 transition duration-500 group-hover:from-black/95" />

              <div className="absolute left-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xs font-semibold text-white backdrop-blur-sm">
                {feature.number}
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                <div className="mb-4 h-px w-10 bg-[#C49A6C] transition-all duration-500 group-hover:w-16" />

                <h3 className="text-2xl font-bold leading-tight">
                  {feature.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-7 text-white/75">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/25 pt-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                    Fernwood Quality
                  </span>

                  <ArrowUpRight
                    size={19}
                    className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
        
      </div>
    </section>
  );
}

export default WhyChooseUs;