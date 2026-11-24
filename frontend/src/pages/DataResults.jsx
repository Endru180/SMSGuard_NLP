import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import SplitHeading from "../components/SplitHeading";
import { Section, Card, Tag } from "../components/ui";

const DATASET_STATS = [
  { value: "1,143", label: "Total Messages" },
  { value: "1,142", label: "After Deduplication" },
  { value: "3", label: "Classes" },
  { value: "2.4:1", label: "Class Imbalance Ratio" },
];

const DISTRIBUTION = [
  {
    name: "Normal",
    width: "49.8%",
    text: "569 (49.8%)",
    bar: "bg-ok text-white",
  },
  {
    name: "Fraud",
    width: "29.3%",
    text: "335 (29.3%)",
    bar: "bg-fraud text-white",
  },
  {
    name: "Promotion",
    width: "20.9%",
    text: "239 (20.9%)",
    bar: "bg-promo-soft text-ink",
  },
];

const METRICS = [
  {
    term: "Fraud Recall",
    desc: "Out of all actual fraud messages, how many did we catch? (Most expensive error is a missed fraud).",
  },
  {
    term: "Macro-F1",
    desc: "The average F1 score of all three classes, weighted equally.",
  },
  {
    term: "ΔF1 & ASR",
    desc: "ΔF1 = drop in score when disguised. ASR = % of caught frauds that now evade capture.",
  },
];

export default function DataResults() {
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    Promise.all([
      fetch("/api/results").then((res) => res.json()),
      fetch("/api/errors").then((res) => res.json()),
    ])
      .then(([resultsData, errorsData]) => {
        setResults(resultsData);
        setErrors(errorsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load data", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="page stack">
      <header>
        <SplitHeading
          as="h1"
          scrub={false}
          className="display text-5xl md:text-6xl"
        >
          Data & Results
        </SplitHeading>
        <p className="mt-6 max-w-3xl text-xl text-ink-2">
          Explore the dataset used, the experimental design, and the evaluation
          metrics. All results are loaded dynamically from our backend.
        </p>
      </header>

      <Section title="The Dataset">
        <Card lift={false} className="p-0">
          <dl className="grid grid-cols-2 gap-px bg-ink md:grid-cols-4">
            {DATASET_STATS.map((s) => (
              <div key={s.label} className="flex flex-col bg-paper p-6">
                <dt className="order-2 mt-1 text-xs text-ink-2">{s.label}</dt>
                <dd className="display text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card lift={false} className="card-tint mt-6">
          <h3 className="display text-xl">Source</h3>
          <p className="mt-2 text-sm text-ink-2">
            Indonesian SMS Spam Classification dataset by Yudi Wibisono
            (Creative Commons), August 5, 2018.
          </p>

          <h3 className="display mt-6 text-xl">Class Distribution</h3>
          <div className="mt-4 flex flex-col gap-3">
            {DISTRIBUTION.map((d) => (
              <div key={d.name} className="flex items-center gap-4">
                <span className="w-24 shrink-0 text-sm font-semibold">
                  {d.name}
                </span>
                <div className="h-8 flex-1 overflow-hidden border-[1.5px] border-ink bg-paper">
                  <motion.div
                    className={`flex h-full items-center whitespace-nowrap px-2 text-xs font-bold ${d.bar}`}
                    initial={reduce ? false : { width: "0%" }}
                    whileInView={{ width: d.width }}
                    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {d.text}
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </Section>

      <Section title="Experimental Design">
        <p className="mb-6 max-w-3xl text-ink-2">
          We evaluate 2 models × 2 conditions (without and with normalization) ×
          4 test sets (Clean, Obfuscated L1, L2, L3).
        </p>
        <Card lift={false} className="p-0">
          <dl className="divide-y-[1.5px] divide-ink">
            {METRICS.map((m) => (
              <div
                key={m.term}
                className="grid gap-2 px-6 py-6 xl:grid-cols-[14rem_1fr] xl:gap-6"
              >
                <dt className="display text-xl">{m.term}</dt>
                <dd className="text-sm text-ink-2">{m.desc}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </Section>

      <section>
        <div className="section-rule">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SplitHeading as="h2" className="display text-3xl md:text-4xl">
              Results
            </SplitHeading>
            <Tag tone="promo">PENDING MODEL TRAINING</Tag>
          </div>
        </div>

        <p className="mt-6 mb-6 text-sm text-ink-2">
          The table below loads directly from{" "}
          <span className="code">results.json</span>. Cells with missing final
          data are marked as pending.
        </p>

        <Card lift={false} className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-ink-2">
                Loading results...
              </div>
            ) : results.length === 0 ? (
              <div className="p-8 text-center text-ink-2">
                No results data yet. (results.json is currently empty).
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-ink text-paper">
                  <tr>
                    <th className="p-4 font-display">Model</th>
                    <th className="p-4 font-display">Normalization</th>
                    <th className="p-4 font-display">Test Set</th>
                    <th className="p-4 text-center font-display">Macro-F1</th>
                    <th className="p-4 text-center font-display">
                      Fraud Recall
                    </th>
                    <th className="p-4 text-center font-display">ΔF1</th>
                    <th className="p-4 text-center font-display">ASR</th>
                    <th className="p-4 text-center font-display">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, i) => (
                    <tr
                      key={i}
                      className="border-t-[1.5px] border-ink odd:bg-paper even:bg-paper-2 hover:bg-signal-soft"
                    >
                      <td className="p-4 font-bold uppercase">{row.model}</td>
                      <td className="p-4">
                        {row.normalization === "on" ? "With" : "Without"}
                      </td>
                      <td className="p-4 uppercase">{row.test_set}</td>
                      <td className="p-4 text-center font-mono">
                        {row.macro_f1 ?? "n/a"}
                      </td>
                      <td className="p-4 text-center font-mono">
                        {row.fraud_recall ?? "n/a"}
                      </td>
                      <td className="p-4 text-center font-mono">
                        {row.delta_f1 ?? "n/a"}
                      </td>
                      <td className="p-4 text-center font-mono">
                        {row.asr ?? "n/a"}
                      </td>
                      <td className="p-4 text-center">
                        <Tag tone={row.status === "final" ? "ok" : "promo"}>
                          {row.status}
                        </Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </section>

      <Section title="Error Analysis">
        <p className="mb-6 text-sm text-ink-2">
          The most expensive mistakes are Fraud messages classified as
          Non-Fraud. Below are examples loaded from{" "}
          <span className="code">errors.json</span>.
        </p>

        <Card lift={false} className="card-tint">
          {loading ? (
            <div className="text-center text-ink-2">Loading errors...</div>
          ) : errors.length === 0 ? (
            <div className="text-center text-ink-2">
              No error data available yet. This section will populate once the
              team finalizes model evaluation.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {errors.map((err, i) => (
                <div
                  key={i}
                  className="rounded-[3px] border-[1.5px] border-ink bg-paper p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs">
                    <Tag tone="fraud">True: {err.true_label}</Tag>
                    <Tag tone="promo">Predicted: {err.predicted_label}</Tag>
                  </div>
                  <p className="mt-3 text-sm">"{err.text}"</p>
                  <p className="mt-2 text-xs text-ink-2">
                    Category: {err.pattern_category}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </Section>
    </div>
  );
}
