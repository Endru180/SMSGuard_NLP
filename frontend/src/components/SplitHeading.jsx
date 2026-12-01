import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Heading whose words rise out of a mask.
 * scrub = true  -> progress is tied to the scrollbar (section titles)
 * scrub = false -> plays on load, no ScrollTrigger (page titles, always on screen)
 */
export default function SplitHeading({
  as: Tag = "h2",
  children,
  className = "",
  scrub = true,
}) {
  const ref = useRef(null);
  const text = String(children);
  const words = text.split(" ");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const inner = el.querySelectorAll("[data-word]");

      if (scrub) {
        gsap.fromTo(
          inner,
          { yPercent: 115 },
          {
            yPercent: 0,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 55%",
              scrub: 0.6,
            },
          },
        );
      } else {
        gsap.fromTo(
          inner,
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.07,
            delay: 0.1,
          },
        );
      }
    });

    return () => mm.revert();
  }, [text, scrub]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-top">
            <span data-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
