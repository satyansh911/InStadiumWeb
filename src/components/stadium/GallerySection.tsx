import ScrollReveal from "../ScrollReveal";
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import type { GalleryImage } from "@/lib/content";

export default function GallerySection({ images, stadiumName }: { images: GalleryImage[]; stadiumName: string }) {
  if (images.length === 0) return null;

  return (
    <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
      <ScrollReveal className="mb-20">
        <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Gallery</span>
        <h2 className="text-4xl md:text-6xl font-light text-plum">
          Visual <span className="italic">Perspective</span>
        </h2>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
        {images.map((image, i) => {
          const isLarge = i === 0 || i === 4;
          return (
            <ScrollReveal
              key={image.url}
              delay={((i % 3) + 1) as 1 | 2 | 3}
              className={isLarge ? "lg:col-span-8" : "lg:col-span-4"}
            >
              <figure className="relative aspect-[16/10] rounded-3xl overflow-hidden group shadow-2xl transition-all duration-700">
                <Image
                  src={getOptimizedImageUrl(image.url, { width: isLarge ? 1200 : 800, height: 800, crop: "fill" })}
                  alt={image.caption ?? `${stadiumName}, photo ${i + 1}`}
                  fill
                  unoptimized
                  className="object-cover transition-all duration-1000 group-hover:scale-110 saturate-[0.8] group-hover:saturate-100"
                />
                {image.caption && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum/80 to-transparent p-8 text-blush text-lg font-light italic opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
