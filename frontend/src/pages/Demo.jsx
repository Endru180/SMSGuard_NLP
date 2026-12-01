import { useState } from "react";
import ObfuscationLab from "./ObfuscationLab";
import SplitHeading from "../components/SplitHeading";
import { Card, Button, Tag, labelClass } from "../components/ui";

const EXAMPLES = [
  {
    text: "PESAN RESMI dri TRI CARE. Selamat anda m-dptkan hadiah CEK TUNAI Sebesar Rp.45jt. Pin undian 94AD653. U/Info kunjungi: [tautan disamarkan]",
    label: "fraud",
  },
  {
    text: "KHUSUS buat kamu. PAKET internet hanya 10ribu dgn kuota 1.5GB selama 30hr, berlaku 24Jam. Balas SMS ini ketik YA ke 919.",
    label: "promo",
  },
  {
    text: "Aku lagi di jalan, nanti kabari ya kalau udah sampai.",
    label: "normal",
  },
  {
    text: "S3l4m4t! N0m0r 4nd4 m3nd4p4tk4n H4d1ah 1 Un1t M0b1l. P1N Pem3n4ng 25ZT67KM. K1lk: [tautan disamarkan]",
    label: "fraud",
  },
  {
    text: "Gr4t1sss kuota 5GB! Bur.u.a.n isi pulsa sekarang, hanya hari ini!",
    label: "promo",
  },
];

function ResultCard({ data, title }) {
  if (!data) return null;
  return (
    <Card lift={false} className="flex h-full flex-col">
      <h3 className="display text-xl">{title || "Result"}</h3>

      <div
        className={`mt-4 inline-block self-start rounded-[3px] border-[1.5px] border-ink px-4 py-2 font-display text-xl font-extrabold ${labelClass(data.label)}`}
      >
        Predicted: {data.label_display}
      </div>

      <p className="mt-4 text-ink-2">
        Confidence:{" "}
        <span className="font-bold text-ink">{data.confidence_bin}</span>
      </p>
      {data.low_confidence && (
        <div className="mt-4 rounded-[3px] border-[1.5px] border-ink bg-promo-soft p-3 text-sm font-semibold">
          Low confidence: please verify manually.
        </div>
      )}

      {data.normalization?.applied && (
        <div className="mt-6 flex-1 border-t-[1.5px] border-ink pt-6">
          <h4 className="font-display text-sm font-bold uppercase tracking-wide">
            What the guard did:
          </h4>
          <p className="mt-3 rounded-[3px] border-[1.5px] border-ink bg-paper-2 p-3 text-sm">
            <span className="block text-xs font-semibold text-ink-2">
              Normalized Text:
            </span>
            {data.normalization.normalized}
          </p>
          {data.normalization.changes.length === 0 ? (
            <p className="mt-3 text-sm text-ink-2">No obfuscation detected.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 font-mono text-sm">
              {data.normalization.changes.map((c, i) => (
                <li
                  key={i}
                  className="rounded-[3px] border border-ink bg-paper-2 px-2 py-1"
                >
                  <span className="text-fraud line-through">{c.from}</span>{" "}
                  <span className="text-ink-2">→</span>{" "}
                  <span className="font-semibold text-ok">{c.to}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}

export default function Demo() {
  const [activeTab, setActiveTab] = useState("check");

  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [normalize, setNormalize] = useState(true);
  const [compareMode, setCompareMode] = useState(false);
  const [error, setError] = useState(null);

  const [compareResult, setCompareResult] = useState(null);

  const handleClassify = async () => {
    if (!text.trim()) {
      setError("Text must not be empty.");
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);
    setCompareResult(null);

    try {
      if (compareMode) {
        const res = await fetch("/api/compare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, model: "baseline" }),
        });
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setCompareResult(data);
      } else {
        const res = await fetch("/api/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, model: "baseline", normalize }),
        });
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setResult(data);
      }
    } catch (err) {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (exText) => {
    setText(exText);
    setResult(null);
    setCompareResult(null);
    setError(null);
  };

  const clearAll = () => {
    setText("");
    setResult(null);
    setCompareResult(null);
    setError(null);
  };

  const tabClass = (id) =>
    `cursor-pointer border-[1.5px] border-ink px-6 py-3 font-display text-sm font-bold ${
      activeTab === id
        ? "bg-ink text-paper"
        : "bg-paper text-ink hover:bg-paper-2"
    }`;

  return (
    <div className="page page-wide">
      <SplitHeading
        as="h1"
        scrub={false}
        className="display text-4xl md:text-6xl"
      >
        SMS Classification
      </SplitHeading>

      {/* TABS NAVIGATION */}
      <div role="tablist" className="mt-10 mb-10 flex">
        <button
          role="tab"
          aria-selected={activeTab === "check"}
          onClick={() => setActiveTab("check")}
          className={`${tabClass("check")} rounded-l-[3px]`}
        >
          Check Message
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "lab"}
          onClick={() => setActiveTab("lab")}
          className={`${tabClass("lab")} -ml-[1.5px] rounded-r-[3px]`}
        >
          Obfuscation Lab
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "lab" ? (
        <ObfuscationLab />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* LEFT: INPUT AREA */}
          <div className="flex flex-col gap-6">
            <Card lift={false}>
              <h2 className="display text-2xl">Input Message</h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste an Indonesian SMS or WhatsApp message here"
                maxLength={500}
                className="field mt-4 h-40 resize-y"
              />

              <div className="mt-2 text-xs text-ink-2">
                <span>{text.length} / 500 chars</span>
              </div>

              {error && (
                <p className="mt-4 text-sm font-bold text-fraud">{error}</p>
              )}

              <div className="mt-6 flex flex-col gap-3">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={normalize}
                    onChange={(e) => setNormalize(e.target.checked)}
                    disabled={compareMode}
                    className="h-4 w-4 accent-ink"
                  />
                  Obfuscation normalization
                </label>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={compareMode}
                    onChange={(e) => setCompareMode(e.target.checked)}
                    className="h-4 w-4 accent-ink"
                  />
                  Compare with and without normalization
                </label>
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  onClick={handleClassify}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Processing..." : "Check Message"}
                </Button>
                <Button variant="ghost" onClick={clearAll}>
                  Clear
                </Button>
              </div>

              <p className="mt-6 text-xs text-ink-2">
                Your message is processed to produce a result and is not stored.
                Avoid pasting OTPs, PINs, or personal data.
              </p>
            </Card>

            <Card lift={false}>
              <h2 className="display text-2xl">Example Messages</h2>
              <div className="mt-4 flex flex-col gap-3">
                {EXAMPLES.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => loadExample(ex.text)}
                    className="cursor-pointer rounded-[3px] border-[1.5px] border-ink bg-paper p-3 text-left text-sm hover:bg-signal-soft"
                  >
                    {ex.text}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* RIGHT: RESULT AREA */}
          <div className="flex flex-col gap-6">
            {compareMode && compareResult ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="display text-2xl">Result</h2>
                  {compareResult.label_changed && (
                    <Tag tone="promo">Normalization changed the outcome</Tag>
                  )}
                </div>
                <div className="grid flex-1 grid-cols-1 gap-6 md:grid-cols-2">
                  <ResultCard
                    data={compareResult.normalize_off}
                    title="Without Normalization"
                  />
                  <ResultCard
                    data={compareResult.normalize_on}
                    title="With Normalization"
                  />
                </div>
              </>
            ) : result ? (
              <ResultCard data={result} />
            ) : (
              <div className="flex h-full min-h-64 items-center justify-center rounded-[3px] border-[1.5px] border-dashed border-ink p-6 text-ink-2">
                Result will appear here.
              </div>
            )}

            <p className="mt-auto text-center text-xs text-ink-2">
              This result is an automated prediction, not legal proof or a
              definitive accusation against the sender. The demo runs the
              TF-IDF + Logistic Regression model (IndoBERT needs a GPU).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
