import SplitHeading from "../components/SplitHeading";
import { Section, Card } from "../components/ui";

const QUESTIONS = [
  {
    title: "RQ1: Baseline Performance",
    text: "How well do the TF-IDF + Logistic Regression baseline and the fine-tuned IndoBERT model perform in classifying Indonesian SMS messages into Normal, Fraud, or Promotion when using clean data?",
  },
  {
    title: "RQ2: Degradation",
    text: "How much does synthetic obfuscation (levels 1–3) degrade performance in terms of ΔF1 and Attack Success Rate (ASR)?",
  },
  {
    title: "RQ3: Recovery",
    text: "Can the normalization module minimize that degradation, and what is the extent of its impact across the two models?",
  },
];

const TEAM = [
  "Jason Nicholas Rahardjo",
  "Andrew Frederick Iskandar",
  "Arnaldo Setiawan",
  "Artemius Jayden Leander",
  "Bryan Vincent",
  "Nataniel Valen Andriko",
];

export default function Research() {
  return (
    <div className="page stack">
      <header>
        <SplitHeading
          as="h1"
          scrub={false}
          className="display text-5xl md:text-6xl"
        >
          Research & About
        </SplitHeading>
        <p className="mt-6 max-w-3xl text-xl text-ink-2">
          The academic foundation, methodology, and team behind SMS-Guard.
        </p>
      </header>

      <Section title="Research Questions">
        <div className="flex flex-col gap-6">
          {QUESTIONS.map((q, i) => (
            <Card key={q.title} index={i}>
              <h3 className="display text-xl">{q.title}</h3>
              <p className="mt-2 max-w-3xl text-sm text-ink-2">{q.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Literature Gap">
        <Card lift={false} className="card-tint">
          <p className="max-w-3xl">
            Based on our review, no previous study on Indonesian SMS
            classification has: (i) measured the performance drop caused by
            character obfuscation, (ii) evaluated a normalization module against
            it, and (iii) compared IndoBERT with a TF-IDF baseline under these
            conditions on a small dataset.
          </p>
        </Card>
      </Section>

      <Section title="Limitations">
        <Card lift={false}>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              The dataset is small (1,142 messages) and dated (2011–2017), so it
              may not represent current fraud tactics.
            </li>
            <li>
              Obfuscation is synthetic and may differ from real attacker
              patterns.
            </li>
            <li>Text-only analysis: no sender metadata or URL analysis.</li>
            <li>Only supports Indonesian (Bahasa Indonesia).</li>
            <li>
              This is an academic prototype, not a production-ready public tool.
            </li>
          </ul>
        </Card>
      </Section>

      <Section title="Ethics & Privacy">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card index={0}>
            <h3 className="display text-xl">Privacy</h3>
            <p className="mt-2 text-sm text-ink-2">
              User messages are never stored. Server logs only record aggregate
              data (e.g., number of requests, detected obfuscation types,
              labels), never the message content.
            </p>
          </Card>
          <Card index={1}>
            <h3 className="display text-xl">Transparency</h3>
            <p className="mt-2 text-sm text-ink-2">
              Every result includes a disclaimer that it is an automated
              prediction, not legal proof or a definitive accusation against the
              sender.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="The Team">
        <p className="mb-6 text-sm text-ink-2">
          Group 2 · Natural Language Processing (COMP6885001) · BINUS University
        </p>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {TEAM.map((name, i) => (
            <Card
              key={name}
              as="li"
              index={i}
              className="flex items-center gap-4 p-4"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center border-[1.5px] border-ink bg-signal font-display text-xl font-extrabold text-ink"
              >
                {name.charAt(0)}
              </span>
              <span className="text-sm font-bold">{name}</span>
            </Card>
          ))}
        </ul>
      </Section>

      <Section title="References">
        <Card lift={false} className="card-tint">
          <ol className="list-decimal space-y-3 pl-6 text-sm text-ink-2">
            <li>
              Otoritas Jasa Keuangan. (2026).{" "}
              <i>OJK dan Bareskrim Polri sepakat perkuat kolaborasi...</i>{" "}
              Siaran Pers SP 09/GKPB/OJK/I/2026.
            </li>
            <li>
              Salman, M., Ikram, M., & Kaafar, M. A. (2024). Investigating
              evasive techniques in SMS spam filtering. <i>IEEE Access, 12</i>,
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
              <i>Dataset klasifikasi Bahasa Indonesia (SMS spam)...</i> Blog
              Yudi Wibisono.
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
              Herwanto, Chusna, N. L., & Arif, M. S. (2021). Klasifikasi SMS
              spam berbahasa Indonesia... <i>J. Media Inform. Budidarma, 5</i>
              (4), 1316-1325.
            </li>
            <li>
              Mustagfirin, M. L., dkk. (2022). Android-based short message
              service filtering... <i>Khazanah Inform., 8</i>(2).
            </li>
            <li>
              Amin, dkk. (2024). Deteksi spam berbahasa Indonesia berbasis teks
              menggunakan model BERT. <i>JTIIK, 11</i>.
            </li>
            <li>
              Latifah, N., Nugraha, G. S., & Dwiyansaputra, R. (2024).
              Multiclass text classification of Indonesian SMS spam...{" "}
              <i>MATRIK</i>.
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
        </Card>
      </Section>

      <footer className="border-t-2 border-ink pt-8 text-center text-xs text-ink-2">
        <p>Dataset credit: Yudi Wibisono (Creative Commons).</p>
        <p>© 2026 Group 2, BINUS University.</p>
      </footer>
    </div>
  );
}
