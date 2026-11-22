export default function Research() {
  return (
    <div className="p-8 text-white max-w-5xl mx-auto space-y-16 pb-20">
      <section>
        <h1 className="text-4xl font-bold mb-4">Research & About</h1>
        <p className="text-gray-300 text-lg">
          The academic foundation, methodology, and team behind SMS-Guard.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          Research Questions
        </h2>
        <div className="space-y-4">
          <div className="bg-[#2a2a2a] p-5 rounded-xl border border-gray-700">
            <h3 className="font-bold text-white mb-2">
              RQ1: Baseline Performance
            </h3>
            <p className="text-sm text-gray-300">
              How well do the TF-IDF + Logistic Regression baseline and the
              fine-tuned IndoBERT model perform in classifying Indonesian SMS
              messages into Normal, Fraud, or Promotion when using clean data?
            </p>
          </div>
          <div className="bg-[#2a2a2a] p-5 rounded-xl border border-gray-700">
            <h3 className="font-bold text-white mb-2">RQ2: Degradation</h3>
            <p className="text-sm text-gray-300">
              How much does synthetic obfuscation (levels 1–3) degrade
              performance in terms of ΔF1 and Attack Success Rate (ASR)?
            </p>
          </div>
          <div className="bg-[#2a2a2a] p-5 rounded-xl border border-gray-700">
            <h3 className="font-bold text-white mb-2">RQ3: Recovery</h3>
            <p className="text-sm text-gray-300">
              Can the normalization module minimize that degradation, and what
              is the extent of its impact across the two models?
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          Literature Gap
        </h2>
        <div className="bg-[#1e1e1e] border-l-4 border-[#ff6b35] p-4">
          <p className="text-gray-300">
            Based on our review, no previous study on Indonesian SMS
            classification has: (i) measured the performance drop caused by
            character obfuscation, (ii) evaluated a normalization module against
            it, and (iii) compared IndoBERT with a TF-IDF baseline under these
            conditions on a small dataset.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">Limitations</h2>
        <ul className="list-disc list-inside text-gray-300 space-y-2 bg-[#2a2a2a] p-6 rounded-xl border border-gray-700">
          <li>
            The dataset is small (1,142 messages) and dated (2011–2017), so it
            may not represent current fraud tactics.
          </li>
          <li>
            Obfuscation is synthetic and may differ from real attacker patterns.
          </li>
          <li>Text-only analysis: no sender metadata or URL analysis.</li>
          <li>Only supports Indonesian (Bahasa Indonesia).</li>
          <li>
            This is an academic prototype, not a production-ready public tool.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">
          Ethics & Privacy
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#2a2a2a] p-5 rounded-xl border border-gray-700">
            <h3 className="font-bold text-white mb-2">Privacy</h3>
            <p className="text-sm text-gray-300">
              User messages are never stored. Server logs only record aggregate
              data (e.g., number of requests, detected obfuscation types,
              labels), never the message content.
            </p>
          </div>
          <div className="bg-[#2a2a2a] p-5 rounded-xl border border-gray-700">
            <h3 className="font-bold text-white mb-2">Transparency</h3>
            <p className="text-sm text-gray-300">
              Every result includes a disclaimer that it is an automated
              prediction, not legal proof or a definitive accusation against the
              sender.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">The Team</h2>
        <p className="text-sm text-gray-400 mb-4">
          Group 2 · Natural Language Processing (COMP6885001) · BINUS University
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[
            "Jason Nicholas Rahardjo",
            "Andrew Frederick Iskandar",
            "Arnaldo Setiawan",
            "Artemius Jayden Leander",
            "Bryan Vincent",
            "Nataniel Valen Andriko",
          ].map((name, i) => (
            <div
              key={i}
              className="bg-[#2a2a2a] p-4 rounded-xl border border-gray-700 text-center"
            >
              <div className="w-12 h-12 bg-[#ff6b35] rounded-full mx-auto mb-3 flex items-center justify-center text-xl font-bold text-white">
                {name.charAt(0)}
              </div>
              <p className="text-sm font-bold text-white">{name}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4 text-[#ff6b35]">References</h2>
        <ol className="list-decimal list-inside text-sm text-gray-400 space-y-2 bg-[#1e1e1e] p-6 rounded-xl border border-gray-700">
          <li>
            Otoritas Jasa Keuangan. (2026).{" "}
            <i>OJK dan Bareskrim Polri sepakat perkuat kolaborasi...</i> Siaran
            Pers SP 09/GKPB/OJK/I/2026.
          </li>
          <li>
            Salman, M., Ikram, M., & Kaafar, M. A. (2024). Investigating evasive
            techniques in SMS spam filtering. <i>IEEE Access, 12</i>,
            24306-24324.
          </li>
          <li>
            Mishra, V., & Joshi, D. (2026). Noise-robust SMS spam
            classification... <i>Procedia Comput. Sci., 282</i>, 2970-2977.
          </li>
          <li>
            Ghourabi, A., & Alohaly, M. (2023). Enhancing spam message
            classification... <i>Sensors, 23</i>(8), 3861.
          </li>
          <li>
            Wibisono, Y. (2018, August 5).{" "}
            <i>Dataset klasifikasi Bahasa Indonesia (SMS spam)...</i> Blog Yudi
            Wibisono.
          </li>
          <li>
            Rahmi, F. (2016).{" "}
            <i>
              Aplikasi SMS spam filtering pada Android menggunakan algoritma
              Naive Bayes
            </i>{" "}
            [Skripsi]. Universitas Pendidikan Indonesia.
          </li>
          <li>
            Imanudin. (2016).{" "}
            <i>Sistem SMS spam filtering berbahasa Indonesia...</i> [Skripsi].
            Universitas Telkom.
          </li>
          <li>
            Syafii, M. H. (2023). Klasifikasi SMS spam dengan komparasi metode
            SVM dan Naive Bayes. <i>Jurnal Methodika, 9</i>(1).
          </li>
          <li>
            Herwanto, Chusna, N. L., & Arif, M. S. (2021). Klasifikasi SMS spam
            berbahasa Indonesia... <i>J. Media Inform. Budidarma, 5</i>(4),
            1316-1325.
          </li>
          <li>
            Mustagfirin, M. L., dkk. (2022). Android-based short message service
            filtering... <i>Khazanah Inform., 8</i>(2).
          </li>
          <li>
            Amin, dkk. (2024). Deteksi spam berbahasa Indonesia berbasis teks
            menggunakan model BERT. <i>JTIIK, 11</i>.
          </li>
          <li>
            Latifah, N., Nugraha, G. S., & Dwiyansaputra, R. (2024). Multiclass
            text classification of Indonesian SMS spam... <i>MATRIK</i>.
          </li>
          <li>
            Salsabila, N. A., dkk. (2018). Colloquial Indonesian lexicon.{" "}
            <i>Proc. IALP</i>, 226-229.
          </li>
          <li>
            Devlin, J., dkk. (2019). BERT: Pre-training of deep bidirectional
            transformers... <i>NAACL-HLT</i>, 4171-4186.
          </li>
          <li>
            Wilie, B., dkk. (2020). IndoNLU: Benchmark and resources...{" "}
            <i>AACL-IJCNLP</i>, 843-857.
          </li>
          <li>
            Koto, F., dkk. (2020). IndoLEM and IndoBERT... <i>COLING</i>,
            757-770.
          </li>
        </ol>
      </section>

      <section className="border-t border-gray-700 pt-8 text-center text-xs text-gray-500">
        <p>Dataset credit: Yudi Wibisono (Creative Commons).</p>
        <p>© 2026 Group 2, BINUS University.</p>
      </section>
    </div>
  );
}
