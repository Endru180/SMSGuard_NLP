import { useState } from "react";
import ObfuscationLab from "./ObfuscationLab";

export default function Demo() {
  const [activeTab, setActiveTab] = useState("check");

  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [normalize, setNormalize] = useState(true);
  const [compareMode, setCompareMode] = useState(false);
  const [error, setError] = useState(null);

  const [compareResult, setCompareResult] = useState(null);

  const examples = [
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

  const getLabelColor = (label) => {
    if (label === "fraud") return "bg-red-600";
    if (label === "promotion") return "bg-yellow-500";
    return "bg-green-600";
  };

  const ResultCard = ({ data, title }) => {
    if (!data) return null;
    const label = data.label;
    return (
      <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 h-full flex flex-col">
        <h3 className="text-lg font-bold text-white mb-4">
          {title || "Result"}
        </h3>

        <div
          className={`inline-block self-start px-4 py-2 rounded-lg text-white font-bold text-xl mb-4 ${getLabelColor(label)}`}
        >
          Predicted: {data.label_display}
        </div>

        <p className="text-gray-300 mb-2">
          Confidence:{" "}
          <span className="font-semibold text-white">
            {data.confidence_bin}
          </span>
        </p>
        {data.low_confidence && (
          <div className="bg-yellow-900 text-yellow-200 p-2 rounded text-sm mb-4">
            Low confidence: please verify manually.
          </div>
        )}

        {data.normalization?.applied && (
          <div className="mt-4 border-t border-gray-600 pt-4 flex-1">
            <h4 className="text-sm font-bold text-gray-400 mb-2">
              What the guard did:
            </h4>
            <p className="text-sm text-gray-300 bg-[#1e1e1e] p-2 rounded mb-2">
              <span className="text-gray-500 block text-xs">
                Normalized Text:
              </span>
              {data.normalization.normalized}
            </p>
            {data.normalization.changes.length === 0 ? (
              <p className="text-xs text-gray-500 italic">
                No obfuscation detected.
              </p>
            ) : (
              <ul className="text-xs text-gray-300 space-y-1">
                {data.normalization.changes.map((c, i) => (
                  <li key={i} className="bg-[#1e1e1e] p-1 rounded">
                    <span className="text-red-400 line-through mr-2">
                      {c.from}
                    </span>
                    → <span className="text-green-400 ml-2">{c.to}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-6">SMS Classification</h1>

      {/* TABS NAVIGATION */}
      <div className="flex border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab("check")}
          className={`px-6 py-3 font-bold text-sm transition ${activeTab === "check" ? "text-[#ff6b35] border-b-2 border-[#ff6b35]" : "text-gray-400 hover:text-white"}`}
        >
          Check Message
        </button>
        <button
          onClick={() => setActiveTab("lab")}
          className={`px-6 py-3 font-bold text-sm transition ${activeTab === "lab" ? "text-[#ff6b35] border-b-2 border-[#ff6b35]" : "text-gray-400 hover:text-white"}`}
        >
          Obfuscation Lab
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "lab" ? (
        <ObfuscationLab />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT: INPUT AREA */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
              <h2 className="text-lg font-bold text-white mb-3">
                Input Message
              </h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste an Indonesian SMS or WhatsApp message here"
                maxLength={500}
                className="w-full h-40 bg-[#a0a0a0] text-black p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff6b35]"
              />

              <div className="flex justify-between text-xs text-gray-400 mt-1 mb-4">
                <span>{text.length} / 500 chars</span>
              </div>

              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

              <div className="flex flex-col gap-2 mb-4">
                <label className="flex items-center gap-2 text-white text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={normalize}
                    onChange={(e) => setNormalize(e.target.checked)}
                    disabled={compareMode}
                    className="accent-[#ff6b35]"
                  />
                  Obfuscation normalization
                </label>
                <label className="flex items-center gap-2 text-white text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compareMode}
                    onChange={(e) => setCompareMode(e.target.checked)}
                    className="accent-[#ff6b35]"
                  />
                  Compare with and without normalization
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleClassify}
                  disabled={loading}
                  className="flex-1 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Check Message"}
                </button>
                <button
                  onClick={clearAll}
                  className="px-6 bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 rounded-lg transition"
                >
                  Clear
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-4">
                Your message is processed to produce a result and is not stored.
                Avoid pasting OTPs, PINs, or personal data.
              </p>
            </div>

            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
              <h2 className="text-lg font-bold text-white mb-3">
                Example Messages
              </h2>
              <div className="flex flex-col gap-2">
                {examples.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => loadExample(ex.text)}
                    className="text-left text-sm bg-[#1e1e1e] p-3 rounded text-gray-300 hover:bg-gray-700 transition"
                  >
                    {ex.text}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: RESULT AREA */}
          <div className="flex flex-col gap-4">
            {compareMode && compareResult ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-bold text-white">Result</h2>
                  {compareResult.label_changed && (
                    <span className="text-xs bg-yellow-600 text-white px-2 py-1 rounded">
                      Normalization changed the outcome
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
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
              <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 h-full flex items-center justify-center text-gray-500">
                Result will appear here.
              </div>
            )}

            <p className="text-xs text-gray-500 text-center mt-auto">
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
