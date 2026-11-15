export default function Home({ setCurrentPage }) {
  return (
    <div className="text-white">
      <section className="bg-gradient-to-br from-[#1e1e1e] to-[#121212] py-20 px-8 text-center border-b border-gray-800">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          Development of an Obfuscation-Resilient SMS Classification System
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
          Check whether an Indonesian SMS is normal, fraud, or a promotion, even
          when scammers disguise the words.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setCurrentPage("demo")}
            className="bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-bold py-3 px-8 rounded-lg text-lg transition"
          >
            Try the Demo
          </button>
          <button
            onClick={() => setCurrentPage("method")}
            className="border border-gray-500 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-lg text-lg transition"
          >
            How it Works
          </button>
        </div>
      </section>

      <div className="max-w-5xl mx-auto p-8 space-y-16">
        <section>
          <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
            The Problem
          </h2>
          <p className="text-gray-300 mb-6">
            Smishing (SMS phishing) is a form of fraud where scammers pretend to
            be trusted parties like couriers, banks, or prize organizers.
            According to the Indonesian Anti-Scam Center (IASC), from Nov 2024
            to Dec 2025, there were:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-3xl font-bold text-white mb-2">411,055</div>
              <div className="text-sm text-gray-400">
                Digital financial fraud reports
              </div>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-3xl font-bold text-white mb-2">
                ~Rp 9 Trillion
              </div>
              <div className="text-sm text-gray-400">
                Estimated financial losses
              </div>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-3xl font-bold text-white mb-2">~4.5%</div>
              <div className="text-sm text-gray-400">Blocked or secured</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            *Note: These figures cover all digital financial fraud, not only
            SMS.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
            Why Keyword Filters Fail
          </h2>
          <p className="text-gray-300 mb-4">
            Standard filters look for exact words. Scammers easily bypass them
            using <strong>obfuscation</strong>:
          </p>
          <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
            <ul className="space-y-4">
              <li>
                <span className="text-gray-400 block mb-1">
                  Character Substitution:
                </span>
                <span className="font-mono text-white">winner</span> →{" "}
                <span className="font-mono text-[#ff6b35]">w1nn3r</span>
              </li>
              <li>
                <span className="text-gray-400 block mb-1">
                  Symbol Insertion:
                </span>
                <span className="font-mono text-white">scam</span> →{" "}
                <span className="font-mono text-[#ff6b35]">sc@m</span>
              </li>
              <li>
                <span className="text-gray-400 block mb-1">
                  Character Repetition:
                </span>
                <span className="font-mono text-white">gratis</span> →{" "}
                <span className="font-mono text-[#ff6b35]">gratiiis</span>
              </li>
            </ul>
            <p className="text-sm text-gray-400 mt-6 italic border-t border-gray-600 pt-4">
              Analogy: It's like a security guard with a list of banned names
              letting someone through because they are wearing a fake mustache.
              Humans can still read the words, but the machine cannot match
              them.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
            How SMS-Guard Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-4xl mb-3">📋</div>
              <h3 className="font-bold text-lg mb-2">1. Paste</h3>
              <p className="text-gray-400 text-sm">
                Paste a suspicious Indonesian SMS into the demo.
              </p>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-4xl mb-3">🛡️</div>
              <h3 className="font-bold text-lg mb-2">2. Guard Unmasks</h3>
              <p className="text-gray-400 text-sm">
                The normalizer undoes the scammer's disguises.
              </p>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-4xl mb-3">⚙️</div>
              <h3 className="font-bold text-lg mb-2">3. Classify</h3>
              <p className="text-gray-400 text-sm">
                The AI model categorizes the cleaned message.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
            The Three Classes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#2a2a2a] p-6 rounded-xl border-t-4 border-green-600">
              <h3 className="font-bold text-xl mb-2 text-green-500">Normal</h3>
              <p className="text-gray-400 text-sm mb-3">
                Standard conversational message.
              </p>
              <div className="text-xs font-mono bg-[#1e1e1e] p-2 rounded text-gray-400">
                "Aku lagi di jalan, nanti kabari ya."
              </div>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border-t-4 border-red-600">
              <h3 className="font-bold text-xl mb-2 text-red-500">Fraud</h3>
              <p className="text-gray-400 text-sm mb-3">
                Phishing, fake prizes, illegal loans.
              </p>
              <div className="text-xs font-mono bg-[#1e1e1e] p-2 rounded text-gray-400">
                "Selamat, PIN pemenang Anda 94AD653..."
              </div>
            </div>
            <div className="bg-[#2a2a2a] p-6 rounded-xl border-t-4 border-yellow-500">
              <h3 className="font-bold text-xl mb-2 text-yellow-500">
                Promotion
              </h3>
              <p className="text-gray-400 text-sm mb-3">
                Unsolicited commercial advertisement.
              </p>
              <div className="text-xs font-mono bg-[#1e1e1e] p-2 rounded text-gray-400">
                "Dapatkan kuota 5GB hanya hari ini!"
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#1e1e1e] border border-gray-700 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-2">Project Status</h2>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-green-900 text-green-300 px-2 py-1 rounded text-xs font-bold">
              COMPLETED
            </span>
            <span className="text-sm text-gray-300">
              Exploratory Data Analysis (EDA)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-yellow-900 text-yellow-300 px-2 py-1 rounded text-xs font-bold">
              IN PROGRESS
            </span>
            <span className="text-sm text-gray-300">
              Normalization Module, Model Training, Evaluation
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            This is an academic prototype, not a production-ready public tool.
          </p>
        </section>
      </div>
    </div>
  );
}
