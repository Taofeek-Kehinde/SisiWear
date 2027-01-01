"use client";

import React, { useEffect, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
// import { ShoppingCart } from "lucide-react";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { getActiveBanners } from "@/lib/api";
import type { PromoBanner } from "@/types";
import banner1 from "../../../public/banner1.png";
import banner2 from "../../../public/banner2.png";
import banner3 from "../../../public/banner3.png";
import banner4 from "../../../public/banner4.png";
import banner5 from "../../../public/banner5.png";

const ROTATION_INTERVAL = 3000;
const TRANSITION_DURATION = 700;

interface HeroSlide {
  id: string;
  image: string | StaticImageData;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

const LOCAL_SLIDES: HeroSlide[] = [
  {
    id: "local-hair-crown",
    image: banner1,
    heading: "Good hair days start here",
    description:
      "Find your next favorite look with beautiful wigs, bundles and hair essentials.",
    ctaLabel: "Shop Hair",
    ctaHref: "/category/hair",
  },
  {
    id: "local-hair-style",
    image: banner2,
    heading: "Your confidence, your style",
    description:
      "Discover standout styles made for every moment and every version of you.",
    ctaLabel: "Explore Wigs",
    ctaHref: "/category/hair",
  },
  {
    id: "local-signature-look",
    image: banner3,
    heading: "Premium hair. Endless ways to shine.",
    description:
      "From soft curls to sleek lengths, find a style that feels like yours.",
    ctaLabel: "Find Your Look",
    ctaHref: "/category/hair",
  },
  {
    id: "local-shop-with-ease",
    image: banner4,
    heading: "Beauty and fashion, all in one place",
    description:
      "Explore the pieces you love and enjoy a simple, convenient checkout.",
    ctaLabel: "Shop Now",
    ctaHref: "/category/all",
  },
];

function toPromoSlide(banner: PromoBanner): HeroSlide {
  return {
    id: `promo-${banner.id}`,
    image: banner.image_url || banner5,
    heading: banner.subtitle || "Discover the collection",
    description: banner.description ?? "",
    ctaLabel: banner.cta_label || "Shop Now",
    ctaHref: banner.cta_href || "/category/all",
  };
}

export function HeroBanner() {
  const [slides, setSlides] = useState<HeroSlide[]>(LOCAL_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [failedPromoSlides, setFailedPromoSlides] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;

    async function loadPromotions() {
      const result = await getActiveBanners();
      if (!mounted || result.error) return;

      setSlides([
        ...LOCAL_SLIDES,
        ...(result.data ?? []).map(toPromoSlide),
      ]);
    }

    loadPromotions();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || isPaused || isTransitioning) return;

    const timer = setTimeout(() => {
      setIsTransitioning(true);
    }, ROTATION_INTERVAL - TRANSITION_DURATION);

    return () => clearTimeout(timer);
  }, [activeIndex, isPaused, isTransitioning, slides.length]);

  useEffect(() => {
    if (!isTransitioning) return;

    const timer = setTimeout(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
      setIsTransitioning(false);
    }, TRANSITION_DURATION + 50);

    return () => clearTimeout(timer);
  }, [isTransitioning, slides.length]);

  const nextIndex = (activeIndex + 1) % slides.length;
  const visibleSlides = [slides[activeIndex], slides[nextIndex]];

  function finishTransition(event: React.TransitionEvent<HTMLDivElement>) {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== "transform"
    ) {
      return;
    }

    setActiveIndex((index) => (index + 1) % slides.length);
    setIsTransitioning(false);
  }

  function goToSlide(index: number) {
    setActiveIndex(index);
    setIsTransitioning(false);
  }

  return (
    <section
      className="w-full"
      aria-label="Featured promotions"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative isolate h-[350px] overflow-hidden rounded-2xl bg-luxe-pink sm:h-[320px] lg:h-[350px]">
        <div
          className={`flex h-full w-[200%] ${
            isTransitioning
              ? "transition-transform duration-700 ease-in-out motion-reduce:transition-none"
              : ""
          }`}
          style={{
            transform: isTransitioning ? "translateX(-50%)" : "translateX(0)",
          }}
          onTransitionEnd={finishTransition}
        >
          {visibleSlides.map((slide, position) => {
            const slideNumber =
              (activeIndex + position) % slides.length;
            const isLocalImage = typeof slide.image !== "string";
            const useFallbackImage =
              !isLocalImage && failedPromoSlides.includes(slide.id);

            return (
              <article
                key={`${slide.id}-${position}`}
                className="relative flex h-full w-1/2 shrink-0 flex-col overflow-hidden bg-luxe-pink sm:flex-row"
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideNumber + 1} of ${slides.length}: ${slide.heading}`}
                aria-hidden={position > 0}
              >
                <div className="relative h-[180px] w-full shrink-0 sm:absolute sm:inset-y-0 sm:right-0 sm:h-full sm:w-[62%]">
                  {isLocalImage || useFallbackImage ? (
                    <Image
                      src={isLocalImage ? slide.image : banner5}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 76vw"
                      preload={position === 0 && activeIndex === 0}
                      className="object-cover object-[center_24%]"
                    />
                  ) : (
                    <LuxeImage
                      src={slide.image}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 76vw"
                      className="object-cover object-[center_24%]"
                      fallbackLabel={slide.heading}
                      onError={() =>
                        setFailedPromoSlides((failed) =>
                          failed.includes(slide.id)
                            ? failed
                            : [...failed, slide.id]
                        )
                      }
                    />
                  )}
                  {!isLocalImage && !useFallbackImage && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 md:hidden" />
                    </>
                  )}
                </div>

                <div className="relative z-10 flex h-[170px] w-full flex-col justify-center px-5 text-white sm:absolute sm:left-0 sm:h-full sm:w-[38%] sm:px-8 md:px-10 lg:px-12">
                  <h2 className="max-w-lg text-xl font-extrabold leading-[1.12] sm:text-3xl sm:leading-tight lg:text-4xl">
                    {slide.heading}
                  </h2>
                  {slide.description && (
                    <p className="mt-2 max-w-md text-[11px] leading-[1.35] text-white/85 sm:mt-3 sm:text-sm lg:text-base">
                      {slide.description}
                    </p>
                  )}
                  <Link
                    href={slide.ctaHref}
                    className="mt-2.5 inline-flex self-start items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-luxe-pink-dark transition-colors hover:bg-luxe-gold-soft sm:mt-5 sm:px-5 sm:py-3 sm:text-sm"
                    tabIndex={position === 0 ? undefined : -1}
                  >
                    {slide.ctaLabel}
                    {/* <ShoppingCart className="h-4 w-4" aria-hidden="true" /> */}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {slides.length > 1 && (
          <div className="absolute bottom-[164px] inset-x-0 z-20 flex items-center justify-center gap-2 sm:bottom-4">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to promotion ${index + 1}: ${slide.heading}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all ${
                  index === activeIndex
                    ? "w-7 bg-white"
                    : "w-2 bg-white/55 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
