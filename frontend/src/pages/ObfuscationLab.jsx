import { useState } from "react";

export default function ObfuscationLab() {
  const [text, setText] = useState(
    "PESAN RESMI dri TRI CARE. Selamat anda m-dptkan hadiah CEK TUNAI Sebesar Rp.45jt. Pin undian 94AD653.",
  );
  const [level, setLevel] = useState(1);
  const [seed, setSeed] = useState(42);
  const [labResult, setLabResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fraudExamples = [
    "PESAN RESMI dri TRI CARE. Selamat anda m-dptkan hadiah CEK TUNAI Sebesar Rp.45jt. Pin undian 94AD653. U/Info kunjungi: [tautan disamarkan]",
    "Selamat, No SimCard Anda Resmi M-dptkan HADIAH 1 Unit HONDA JAZZ. PIN PEMENANG Anda 25ZT67KM. U/Info Cek Pin Klik: [tautan disamarkan]",
    "ma, isi dl pulsa 20 rb di nmr ini 08xxxxxxxxxx",
  ];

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

  const getLabelColor = (label) => {
    if (label === "fraud") return "bg-red-600";
    if (label === "promotion") return "bg-yellow-500";
    return "bg-green-600";
  };

  return (
    <div className="text-white">
      <h1 className="text-3xl font-bold mb-2">Obfuscation Lab</h1>
      <p className="text-gray-400 mb-8 max-w-3xl">
        See how scammers disguise messages and whether our normalizer can catch
        them. Levels 1-3 disguise only suspicious keywords; level 4 disguises
        every word.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 flex flex-col gap-4">
          <div>
            <label className="text-sm font-bold text-gray-300 block mb-1">
              Select Fraud Example:
            </label>
            <select
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-[#1e1e1e] text-white p-2 rounded border border-gray-600 text-sm"
            >
              {fraudExamples.map((ex, i) => (
                <option key={i} value={ex}>
                  {ex.slice(0, 50)}...
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-300 block mb-1">
              Or Paste Custom Message:
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-32 bg-[#a0a0a0] text-black p-3 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-300 block mb-1">
              Obfuscation Level:
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl)}
                  className={`flex-1 py-2 rounded font-bold text-sm transition ${level === lvl ? "bg-[#ff6b35]" : "bg-gray-700 hover:bg-gray-600"}`}
                >
                  Level {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setSeed(Math.floor(Math.random() * 10000))}
              className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded text-sm font-bold"
            >
              Re-roll Seed
            </button>
            <button
              onClick={handleRunLab}
              disabled={loading}
              className="flex-[2] bg-[#ff6b35] hover:bg-[#e55a2b] py-2 rounded text-sm font-bold disabled:opacity-50"
            >
              {loading ? "Running..." : "Disguise & Classify"}
            </button>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          {!labResult ? (
            <div className="bg-[#2a2a2a] rounded-xl border border-gray-700 h-full flex items-center justify-center text-gray-500">
              Results will appear here.
            </div>
          ) : (
            <>
              <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
                <h3 className="text-sm font-bold text-gray-400 mb-2">
                  Disguised Version (Level {level}):
                </h3>
                <p className="text-white font-mono bg-[#1e1e1e] p-3 rounded">
                  {
                    labResult.obfuscated_without_normalization.normalization
                      .original
                  }
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 flex flex-col items-center text-center">
                  <h4 className="text-xs text-gray-400 uppercase font-bold mb-2">
                    Original
                  </h4>
                  <div
                    className={`px-3 py-1 rounded font-bold text-sm ${getLabelColor(labResult.clean.label)}`}
                  >
                    {labResult.clean.label_display}
                  </div>
                </div>

                <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 flex flex-col items-center text-center relative">
                  <h4 className="text-xs text-gray-400 uppercase font-bold mb-2">
                    No Normalizer
                  </h4>
                  <div
                    className={`px-3 py-1 rounded font-bold text-sm ${getLabelColor(labResult.obfuscated_without_normalization.label)}`}
                  >
                    {labResult.obfuscated_without_normalization.label_display}
                  </div>
                  {labResult.evasion_succeeded && (
                    <div className="absolute -top-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow">
                      🚨 Evasion Succeeded
                    </div>
                  )}
                </div>

                <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 flex flex-col items-center text-center relative">
                  <h4 className="text-xs text-gray-400 uppercase font-bold mb-2">
                    With Normalizer
                  </h4>
                  <div
                    className={`px-3 py-1 rounded font-bold text-sm ${getLabelColor(labResult.obfuscated_with_normalization.label)}`}
                  >
                    {labResult.obfuscated_with_normalization.label_display}
                  </div>
                  {labResult.guard_recovered && (
                    <div className="absolute -top-3 bg-green-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow">
                      🛡️ Guard Recovered
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center">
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
