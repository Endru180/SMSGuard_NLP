import { useState } from "react";
import SplitHeading from "../components/SplitHeading";
import { Card, Button, Tag, labelClass } from "../components/ui";

const FRAUD_EXAMPLES = [
  "PESAN RESMI dri TRI CARE. Selamat anda m-dptkan hadiah CEK TUNAI Sebesar Rp.45jt. Pin undian 94AD653. U/Info kunjungi: [tautan disamarkan]",
  "Selamat, No SimCard Anda Resmi M-dptkan HADIAH 1 Unit HONDA JAZZ. PIN PEMENANG Anda 25ZT67KM. U/Info Cek Pin Klik: [tautan disamarkan]",
  "ma, isi dl pulsa 20 rb di nmr ini 08xxxxxxxxxx",
];

function Outcome({ title, label, note }) {
  return (
    <Card lift={false} className="flex flex-col items-start gap-3">
      <h4 className="font-display text-xs font-bold uppercase tracking-wide text-ink-2">
        {title}
      </h4>
      <div
        className={`rounded-[3px] border-[1.5px] border-ink px-3 py-1 font-display text-lg font-extrabold ${labelClass(label.key)}`}
      >
        {label.display}
      </div>
      {note}
    </Card>
  );
}

export default function ObfuscationLab() {
  const [text, setText] = useState(
    "PESAN RESMI dri TRI CARE. Selamat anda m-dptkan hadiah CEK TUNAI Sebesar Rp.45jt. Pin undian 94AD653.",
  );
  const [level, setLevel] = useState(1);
  const [seed, setSeed] = useState(42);
  const [labResult, setLabResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRunLab = async () => {
    if (!text.trim()) {
      setError("Text must not be empty.");
      return;
    }
    setError(null);
    setLoading(true);
    setLabResult(null);

    try {
      const res = await fetch("/api/lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, level, seed, model: "baseline" }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setLabResult(data);
    } catch (err) {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SplitHeading as="h2" className="display text-3xl md:text-4xl">
        Obfuscation Lab
      </SplitHeading>
      <p className="mt-4 mb-10 max-w-3xl text-ink-2">
        See how scammers disguise messages and whether our normalizer can catch
        them. Levels 1-3 disguise only suspicious keywords; level 4 disguises every word.
      </p>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card lift={false} className="flex flex-col gap-6 xl:col-span-1">
          <div>
            <label
              htmlFor="lab-example"
              className="mb-2 block font-display text-sm font-bold"
            >
              Select Fraud Example:
            </label>
            <select
              id="lab-example"
              onChange={(e) => setText(e.target.value)}
              className="field text-sm"
            >
              {FRAUD_EXAMPLES.map((ex, i) => (
                <option key={i} value={ex}>
                  {ex.slice(0, 50)}...
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lab-text"
              className="mb-2 block font-display text-sm font-bold"
            >
              Or Paste Custom Message:
            </label>
            <textarea
              id="lab-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="field h-32 resize-y text-sm"
            />
          </div>

          <div>
            <span className="mb-2 block font-display text-sm font-bold">
              Obfuscation Level:
            </span>
            <div className="flex">
              {[1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl)}
                  aria-pressed={level === lvl}
                  className={`flex-1 cursor-pointer border-[1.5px] border-ink py-2 font-display text-sm font-bold first:rounded-l-[3px] last:rounded-r-[3px] [&:not(:first-child)]:-ml-[1.5px] ${
                    level === lvl
                      ? "bg-signal text-ink"
                      : "bg-paper text-ink hover:bg-paper-2"
                  }`}
                >
                  Level {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setSeed(Math.floor(Math.random() * 10000))}
            >
              Re-roll Seed
            </Button>
            <Button
              className="flex-[2]"
              onClick={handleRunLab}
              disabled={loading}
            >
              {loading ? "Running..." : "Disguise & Classify"}
            </Button>
          </div>
          {error && <p className="text-sm font-bold text-fraud">{error}</p>}
        </Card>

        <div className="flex flex-col gap-6 xl:col-span-2">
          {!labResult ? (
            <div className="flex h-full min-h-64 items-center justify-center rounded-[3px] border-[1.5px] border-dashed border-ink p-6 text-ink-2">
              Results will appear here.
            </div>
          ) : (
            <>
              <Card lift={false}>
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-ink-2">
                  Disguised Version (Level {level}):
                </h3>
                <p className="mt-3 rounded-[3px] border-[1.5px] border-ink bg-paper-2 p-3 font-mono text-sm">
                  {
                    labResult.obfuscated_without_normalization.normalization
                      .original
                  }
                </p>
              </Card>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <Outcome
                  title="Original"
                  label={{
                    key: labResult.clean.label,
                    display: labResult.clean.label_display,
                  }}
                />
                <Outcome
                  title="No Normalizer"
                  label={{
                    key: labResult.obfuscated_without_normalization.label,
                    display:
                      labResult.obfuscated_without_normalization.label_display,
                  }}
                  note={
                    labResult.evasion_succeeded && (
                      <Tag tone="fraud">Evasion Succeeded</Tag>
                    )
                  }
                />
                <Outcome
                  title="With Normalizer"
                  label={{
                    key: labResult.obfuscated_with_normalization.label,
                    display:
                      labResult.obfuscated_with_normalization.label_display,
                  }}
                  note={
                    labResult.guard_recovered && (
                      <Tag tone="ok">Guard Recovered</Tag>
                    )
                  }
                />
              </div>
              <p className="text-center text-xs text-ink-2">
                Note: This is a demonstration of the Attack Success Rate (ASR)
                concept. A single message is not statistical proof.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
