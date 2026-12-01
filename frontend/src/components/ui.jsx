import { motion, useReducedMotion } from "motion/react";
import SplitHeading from "./SplitHeading";

const INK = "#3b0a18";
const NO_SHADOW = `0 0 0 0 ${INK}`;
const EASE = [0.22, 1, 0.36, 1];

/** Section = ink rule + word-by-word title + content. */
export function Section({ title, children, className = "" }) {
  return (
    <section className={className}>
      <div className="section-rule">
        <SplitHeading as="h2" className="display text-3xl md:text-4xl">
          {title}
        </SplitHeading>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/**
 * Card with a clip-path wipe on entry and a hard-shadow lift on hover (Motion).
 * No opacity animation anywhere.
 */
export function Card({
  children,
  className = "",
  index = 0,
  lift = true,
  as = "div",
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];

  return (
    <Comp
      className={`card ${className}`}
      initial={
        reduce
          ? false
          : {
              clipPath: "inset(-12px -12px 100% -12px)",
              y: 28,
              boxShadow: NO_SHADOW,
            }
      }
      whileInView={{
        clipPath: "inset(-12px -12px -12px -12px)",
        y: 0,
        boxShadow: NO_SHADOW,
      }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{
        duration: 0.7,
        ease: EASE,
        delay: Math.min(index, 5) * 0.07,
      }}
      whileHover={
        lift && !reduce
          ? {
              y: -4,
              boxShadow: `6px 6px 0 0 ${INK}`,
              transition: { type: "spring", stiffness: 420, damping: 28 },
            }
          : undefined
      }
    >
      {children}
    </Comp>
  );
}

/** Button that physically lifts off the page on hover. No fading. */
export function Button({
  variant = "primary",
  className = "",
  disabled = false,
  children,
  ...rest
}) {
  const reduce = useReducedMotion();
  const live = !disabled && !reduce;

  return (
    <motion.button
      className={`btn btn-${variant} ${className}`}
      disabled={disabled}
      initial={false}
      animate={{ x: 0, y: 0, boxShadow: NO_SHADOW }}
      whileHover={
        live ? { x: -2, y: -2, boxShadow: `4px 4px 0 0 ${INK}` } : undefined
      }
      whileTap={live ? { x: 0, y: 0, boxShadow: NO_SHADOW } : undefined}
      transition={{ type: "spring", stiffness: 520, damping: 32 }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function Tag({ tone = "neutral", children, className = "" }) {
  const toneClass =
    tone === "ok"
      ? "tag-ok"
      : tone === "fraud"
        ? "tag-fraud"
        : tone === "promo"
          ? "tag-promo"
          : "";
  return <span className={`tag ${toneClass} ${className}`}>{children}</span>;
}

/** Solid label chip used for Normal / Fraud / Promotion results. */
export function labelClass(label) {
  if (label === "fraud") return "bg-fraud text-white";
  if (label === "promotion") return "bg-promo-soft text-ink";
  return "bg-ok text-white";
}
