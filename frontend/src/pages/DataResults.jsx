import { useState, useEffect } from "react";

export default function DataResults() {
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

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
    <div className="p-8 text-white max-w-6xl mx-auto space-y-16 pb-20">
      <section>
        <h1 className="text-4xl font-bold mb-4">Data & Results</h1>
        <p className="text-gray-300 text-lg">
          Explore the dataset used, the experimental design, and the evaluation
          metrics. All results are loaded dynamically from our backend.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#ff6b35]">The Dataset</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 text-center">
            <div className="text-2xl font-bold text-white">1,143</div>
            <div className="text-xs text-gray-400">Total Messages</div>
          </div>
          <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 text-center">
            <div className="text-2xl font-bold text-white">1,142</div>
            <div className="text-xs text-gray-400">After Deduplication</div>
          </div>
          <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 text-center">
            <div className="text-2xl font-bold text-white">3</div>
            <div className="text-xs text-gray-400">Classes</div>
          </div>
          <div className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 text-center">
            <div className="text-2xl font-bold text-white">2.4:1</div>
            <div className="text-xs text-gray-400">Class Imbalance Ratio</div>
          </div>
        </div>

        <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-700">
          <h3 className="font-bold mb-2">Source</h3>
          <p className="text-sm text-gray-300 mb-4">
            Indonesian SMS Spam Classification dataset by Yudi Wibisono
            (Creative Commons), August 5, 2018.
          </p>

          <h3 className="font-bold mb-2 mt-6">Class Distribution</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="w-20 text-sm text-green-500">Normal</span>
              <div className="flex-1 bg-gray-800 h-6 rounded overflow-hidden">
                <div
                  className="bg-green-600 h-full text-xs flex items-center px-2 text-white font-bold"
                  style={{ width: "49.7%" }}
                >
                  568 (49.7%)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-20 text-sm text-red-500">Fraud</span>
              <div className="flex-1 bg-gray-800 h-6 rounded overflow-hidden">
                <div
                  className="bg-red-600 h-full text-xs flex items-center px-2 text-white font-bold"
                  style={{ width: "29.3%" }}
                >
                  335 (29.3%)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-20 text-sm text-yellow-500">Promotion</span>
              <div className="flex-1 bg-gray-800 h-6 rounded overflow-hidden">
                <div
                  className="bg-yellow-500 h-full text-xs flex items-center px-2 text-black font-bold"
                  style={{ width: "20.9%" }}
                >
                  239 (20.9%)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          Experimental Design
        </h2>
        <p className="text-gray-300 mb-4">
          We evaluate 2 models × 2 conditions (without and with normalization) ×
          5 test sets (Clean, Obfuscated L1, L2, L3, L4).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#2a2a2a] p-4 rounded border border-gray-700">
            <h4 className="font-bold text-white mb-1">Fraud Recall</h4>
            <p className="text-xs text-gray-400">
              Out of all actual fraud messages, how many did we catch? (Most
              expensive error is a missed fraud).
            </p>
          </div>
          <div className="bg-[#2a2a2a] p-4 rounded border border-gray-700">
            <h4 className="font-bold text-white mb-1">Macro-F1</h4>
            <p className="text-xs text-gray-400">
              The average F1 score of all three classes, weighted equally.
            </p>
          </div>
          <div className="bg-[#2a2a2a] p-4 rounded border border-gray-700">
            <h4 className="font-bold text-white mb-1">ΔF1 & ASR</h4>
            <p className="text-xs text-gray-400">
              ΔF1 = drop in score when disguised. ASR = % of caught frauds that
              now evade capture.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[#ff6b35]">Results</h2>
          <span className="bg-green-900 text-green-300 text-xs px-3 py-1 rounded-full font-bold">
            FINAL (5-FOLD MEAN)
          </span>
        </div>

        <p className="text-sm text-gray-400 mb-4">
          The table below is read from the experiment output in{" "}
          <code>results/</code> (mean over 5 folds). ΔF1 and ASR are measured
          against the clean test set, so they are not defined for it.
        </p>

        <div className="overflow-x-auto bg-[#1e1e1e] rounded-xl border border-gray-700">
          {loading ? (
            <div className="p-8 text-center text-gray-400">
              Loading results...
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No results found. Check that the results/ folder exists.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#2a2a2a] text-gray-300 border-b border-gray-700">
                <tr>
                  <th className="p-4 font-bold">Model</th>
                  <th className="p-4 font-bold">Normalization</th>
                  <th className="p-4 font-bold">Test Set</th>
                  <th className="p-4 font-bold text-center">Macro-F1</th>
                  <th className="p-4 font-bold text-center">Fraud Recall</th>
                  <th className="p-4 font-bold text-center">ΔF1</th>
                  <th className="p-4 font-bold text-center">ASR</th>
                  <th className="p-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-800 hover:bg-[#2a2a2a]"
                  >
                    <td className="p-4 uppercase font-bold">{row.model}</td>
                    <td className="p-4">
                      {row.normalization === "on" ? "With" : "Without"}
                    </td>
                    <td className="p-4 uppercase">{row.test_set}</td>
                    <td className="p-4 text-center">{row.macro_f1 ?? "—"}</td>
                    <td className="p-4 text-center">
                      {row.fraud_recall ?? "—"}
                    </td>
                    <td className="p-4 text-center">{row.delta_f1 ?? "—"}</td>
                    <td className="p-4 text-center">{row.asr ?? "—"}</td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${row.status === "final" ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          Error Analysis
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          The most expensive mistakes are Fraud messages classified as
          Non-Fraud. Below are fraud messages that were not detected on clean text.
        </p>

        <div className="bg-[#1e1e1e] rounded-xl border border-gray-700 p-6">
          {loading ? (
            <div className="text-center text-gray-400">Loading errors...</div>
          ) : errors.length === 0 ? (
            <div className="text-center text-gray-400 italic">
              No error data available.
            </div>
          ) : (
            <div className="space-y-3">
              {errors.map((err, i) => (
                <div
                  key={i}
                  className="bg-[#2a2a2a] p-4 rounded border border-gray-600"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-red-400 font-bold">
                      True: {err.true_label}
                    </span>
                    <span className="text-yellow-400 font-bold">
                      Predicted: {err.predicted_label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">"{err.text}"</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Category: {err.pattern_category}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
