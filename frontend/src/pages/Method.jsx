import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SplitHeading from "../components/SplitHeading";
import { Section, Card } from "../components/ui";

const FAQS = [
  {
    q: "Is my message stored?",
    a: "No. Your message is processed in memory to produce a result and is immediately discarded. We only log aggregate data (like total requests and latency), never the message text.",
  },
  {
    q: "Is this result legal proof?",
    a: "No. This is an automated prediction, not legal proof or a definitive accusation against the sender. Always verify through official channels if you are in doubt.",
  },
  {
    q: "Does it support other languages?",
    a: "Currently, the system is trained exclusively on Indonesian SMS messages (Bahasa Indonesia). It may not perform well on English or regional languages.",
  },
  {
    q: "Why is the model sometimes unsure?",
    a: "Messages that are very short, use heavy slang, or fall outside the training data distribution can result in low confidence. When confidence is Low, the system will prompt you to verify manually.",
  },
  {
    q: "Can I use this for WhatsApp?",
    a: "Yes. The text classification model only looks at the text. You can paste a WhatsApp message into the demo, as long as it is written in Indonesian.",
  },
];

const PIPELINE = [
  "Input",
  "Validation",
  "Cleaning",
  "Normalization",
  "Classification",
];

const RULES = [
  {
    step: 1,
    rule: "Protect structured values",
    example: "PIN 94AD653, Rp.45jt → __pin__, __rp__",
  },
  { step: 2, rule: "Join spaced letters", example: "m e n a n g → menang" },
  { step: 3, rule: "Remove separators", example: "s.c.a.m → scam" },
  {
    step: 4,
    rule: "Decode symbols & leetspeak",
    example: "sc@m → scam, gr4tis → gratis",
  },
  {
    step: 5,
    rule: "Shorten repeated letters",
    example: "gratiiis → gratis (only if the result is a known word)",
  },
  {
    step: 6,
    rule: "Merge split words",
    example: "gra tis → gratis (known words only)",
  },
];

export default function Method() {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="page stack">
      <header>
        <SplitHeading
          as="h1"
          scrub={false}
          className="display text-5xl md:text-6xl"
        >
          How It Works
        </SplitHeading>
        <p className="mt-6 max-w-3xl text-xl text-ink-2">
          SMS-Guard uses a five-step pipeline to clean disguised text and
          classify it using Natural Language Processing (NLP).
        </p>
      </header>

      <Section title="The Pipeline">
        <Card lift={false} className="p-0">
          <ol className="grid grid-cols-1 gap-px bg-ink md:grid-cols-5">
            {PIPELINE.map((name) => (
              <li
                key={name}
                className={`relative px-4 py-6 text-center font-display text-sm font-bold md:after:absolute md:after:-right-[0.45rem] md:after:top-1/2 md:after:z-10 md:after:-translate-y-1/2 md:after:bg-ink md:after:px-1 md:after:text-paper md:after:content-['→'] md:last:after:content-none ${
                  name === "Normalization" ? "bg-coral" : "bg-paper"
                }`}
              >
                {name}
              </li>
            ))}
          </ol>
        </Card>
      </Section>

      <Section title="The 6 Normalization Rules">
        <p className="mb-6 max-w-3xl text-ink-2">
          The normalizer works on text that was already cleaned: lowercased,
          with PINs, phone numbers, cash amounts and links replaced by typed
          tokens such as __pin__. It rebuilds words from a list of 49
          suspicious keywords, so words outside that list are only partly
          decoded.
        </p>
        <Card lift={false} className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-ink text-paper">
                  <th className="p-4 font-display">Step</th>
                  <th className="p-4 font-display">Rule</th>
                  <th className="p-4 font-display">Example</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {RULES.map((r) => (
                  <tr
                    key={r.step}
                    className="border-t-[1.5px] border-ink odd:bg-paper even:bg-paper-2"
                  >
                    <td className="p-4 font-mono font-bold text-signal-ink">
                      {r.step}
                    </td>
                    <td className="p-4">{r.rule}</td>
                    <td className="p-4 font-mono">
                      {r.example}
                      {r.note && <span className="text-ink-2"> {r.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card lift={false} className="card-tint mt-6">
          <h4 className="display text-xl">Why protect numbers?</h4>
          <p className="mt-2 text-sm text-ink-2">
            98.2% of Fraud messages in our dataset contain numbers (PINs, phone
            numbers, cash amounts). The cleaning step replaces them with typed
            tokens (<span className="code text-ink">__pin__</span>,{" "}
            <span className="code text-ink">__rp__</span>,{" "}
            <span className="code text-ink">__phone__</span>) before the
            normalizer runs, so the normalizer cannot alter them and the model
            still sees that a message contains a PIN or an amount.
          </p>
        </Card>
      </Section>

      <Section title="The Two Models">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card index={0}>
            <h3 className="display text-2xl">
              Baseline: TF-IDF + Logistic Regression
            </h3>
            <p className="mt-2 text-sm text-ink-2">
              Analogy: Giving a score to words that are unique to a specific
              class.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
              <li>
                <strong>Pros:</strong> Very fast, interpretable, easy to run on
                low-end devices.
              </li>
              <li>
                <strong>Cons:</strong> Doesn't understand context, only exact
                word matching.
              </li>
            </ul>
          </Card>

          <Card index={1} className="card-signal">
            <h3 className="display text-2xl">Main: IndoBERT</h3>
            <p className="mt-2 text-sm text-ink-2">
              Analogy: Hiring a fluent Indonesian speaker and training them
              specifically to spot SMS fraud.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
              <li>
                <strong>Pros:</strong> Understands full sentence context and
                nuance.
              </li>
              <li>
                <strong>Cons:</strong> Requires more compute power (slow on CPU)
                and needs calibration.
              </li>
            </ul>
          </Card>
        </div>
      </Section>

      <Section title="Frequently Asked Questions">
        <div className="flex flex-col gap-4">
          {FAQS.map((faq, i) => {
            const open = openFaq === i;
            return (
              <Card key={faq.q} index={i} lift={false} className="p-0">
                <h3>
                  <button
                    onClick={() => toggleFaq(i)}
                    aria-expanded={open}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left font-display text-lg font-bold hover:bg-signal-soft"
                  >
                    {faq.q}
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center border-[1.5px] border-ink bg-paper font-mono text-base"
                    >
                      {open ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t-[1.5px] border-ink px-6 py-4 text-sm leading-relaxed text-ink-2">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
