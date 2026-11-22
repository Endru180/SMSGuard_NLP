import { useState } from "react";

export default function Method() {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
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

  return (
    <div className="p-8 text-white max-w-5xl mx-auto space-y-16 pb-20">
      <section>
        <h1 className="text-4xl font-bold mb-4">How It Works</h1>
        <p className="text-gray-300 text-lg">
          SMS-Guard uses a six-step pipeline to clean disguised text and
          classify it using Natural Language Processing (NLP).
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#ff6b35]">The Pipeline</h2>
        <div className="flex flex-col md:flex-row gap-2 text-center text-sm font-bold">
          <div className="flex-1 bg-[#2a2a2a] p-4 rounded-lg border border-gray-700">
            Input
          </div>
          <div className="flex items-center justify-center text-gray-500">
            →
          </div>
          <div className="flex-1 bg-[#2a2a2a] p-4 rounded-lg border border-gray-700">
            Validation
          </div>
          <div className="flex items-center justify-center text-gray-500">
            →
          </div>
          <div className="flex-1 bg-[#2a2a2a] p-4 rounded-lg border border-gray-700">
            Cleaning
          </div>
          <div className="flex items-center justify-center text-gray-500">
            →
          </div>
          <div className="flex-1 bg-[#ff6b35] p-4 rounded-lg text-white shadow-lg">
            Normalization
          </div>
          <div className="flex items-center justify-center text-gray-500">
            →
          </div>
          <div className="flex-1 bg-[#2a2a2a] p-4 rounded-lg border border-gray-700">
            Classification
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          The 8 Normalization Rules
        </h2>
        <p className="text-gray-300 mb-4">
          The normalizer processes token by token. Order matters: we protect
          numbers first before touching anything else.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1e1e1e] text-gray-300">
                <th className="p-3 border border-gray-700">Step</th>
                <th className="p-3 border border-gray-700">Rule</th>
                <th className="p-3 border border-gray-700">Example</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              <tr className="bg-[#2a2a2a]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  1
                </td>
                <td className="p-3 border border-gray-700">Numeric Guard</td>
                <td className="p-3 border border-gray-700 font-mono">
                  PIN 94AD653 <span className="text-gray-500">(unchanged)</span>
                </td>
              </tr>
              <tr className="bg-[#1e1e1e]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  2
                </td>
                <td className="p-3 border border-gray-700">
                  Protected Tokens & URLs
                </td>
                <td className="p-3 border border-gray-700 font-mono">
                  4G, 5GB <span className="text-gray-500">(unchanged)</span>
                </td>
              </tr>
              <tr className="bg-[#2a2a2a]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  3
                </td>
                <td className="p-3 border border-gray-700">
                  Symbols to Letters
                </td>
                <td className="p-3 border border-gray-700 font-mono">
                  sc@m → scam
                </td>
              </tr>
              <tr className="bg-[#1e1e1e]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  4
                </td>
                <td className="p-3 border border-gray-700">
                  Separator Removal
                </td>
                <td className="p-3 border border-gray-700 font-mono">
                  s.c.a.m → scam
                </td>
              </tr>
              <tr className="bg-[#2a2a2a]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  5
                </td>
                <td className="p-3 border border-gray-700">
                  Elongation Reduction
                </td>
                <td className="p-3 border border-gray-700 font-mono">
                  buruaaan → buruan
                </td>
              </tr>
              <tr className="bg-[#1e1e1e]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  6
                </td>
                <td className="p-3 border border-gray-700">
                  Leetspeak Translation
                </td>
                <td className="p-3 border border-gray-700 font-mono">
                  gr4tis → gratis
                </td>
              </tr>
              <tr className="bg-[#2a2a2a]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  7
                </td>
                <td className="p-3 border border-gray-700">Slang Expansion</td>
                <td className="p-3 border border-gray-700 font-mono">
                  yg → yang, dri → dari
                </td>
              </tr>
              <tr className="bg-[#1e1e1e]">
                <td className="p-3 border border-gray-700 font-bold text-[#ff6b35]">
                  8
                </td>
                <td className="p-3 border border-gray-700">Symbol Cleanup</td>
                <td className="p-3 border border-gray-700 font-mono">
                  gratis! → gratis
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="bg-[#1e1e1e] border-l-4 border-[#ff6b35] p-4 mt-6">
          <h4 className="font-bold text-white mb-1">Why protect numbers?</h4>
          <p className="text-sm text-gray-300">
            98.2% of Fraud messages in our dataset contain numbers (PINs, phone
            numbers, cash amounts). If the normalizer accidentally alters a PIN
            like <span className="font-mono text-white">94AD653</span> or a cash
            amount like <span className="font-mono text-white">Rp.45jt</span>,
            the model loses its strongest signal for detecting fraud.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#ff6b35]">
          The Two Models
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
            <h3 className="font-bold text-xl text-white mb-2">
              Baseline: TF-IDF + Logistic Regression
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Analogy: Giving a score to words that are unique to a specific
              class.
            </p>
            <ul className="text-sm space-y-2 text-gray-300 list-disc list-inside">
              <li>
                <strong>Pros:</strong> Very fast, interpretable, easy to run on
                low-end devices.
              </li>
              <li>
                <strong>Cons:</strong> Doesn't understand context, only exact
                word matching.
              </li>
            </ul>
          </div>

          <div className="bg-[#2a2a2a] p-6 rounded-xl border border-[#ff6b35]">
            <h3 className="font-bold text-xl text-white mb-2">
              Main: IndoBERT
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Analogy: Hiring a fluent Indonesian speaker and training them
              specifically to spot SMS fraud.
            </p>
            <ul className="text-sm space-y-2 text-gray-300 list-disc list-inside">
              <li>
                <strong>Pros:</strong> Understands full sentence context and
                nuance.
              </li>
              <li>
                <strong>Cons:</strong> Requires more compute power (slow on CPU)
                and needs calibration.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#ff6b35]">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-[#2a2a2a] rounded-lg border border-gray-700 overflow-hidden"
            >
              <button
                onClick={() => toggleFaq(i)}
                className="w-full text-left p-4 font-bold text-white flex justify-between items-center hover:bg-[#333] transition"
              >
                {faq.q}
                <span>{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && (
                <div className="px-4 pb-4 pt-3 text-sm text-gray-300 border-t border-gray-700 mt-2 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
