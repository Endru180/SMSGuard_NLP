import SplitHeading from "../components/SplitHeading";
import { Section, Card, Button, Tag } from "../components/ui";

export default function Home({ setCurrentPage }) {
  const stats = [
    { value: "411,055", label: "Digital financial fraud reports" },
    { value: "~Rp 9 Trillion", label: "Estimated financial losses" },
    { value: "~4.5%", label: "Blocked or secured" },
  ];

  const obfuscations = [
    { name: "Character Substitution:", from: "winner", to: "w1nn3r" },
    { name: "Symbol Insertion:", from: "scam", to: "sc@m" },
    { name: "Character Repetition:", from: "gratis", to: "gratiiis" },
  ];

  const steps = [
    {
      title: "Paste",
      text: "Paste a suspicious Indonesian SMS into the demo.",
    },
    {
      title: "Guard Unmasks",
      text: "The normalizer undoes the scammer's disguises.",
    },
    {
      title: "Classify",
      text: "The AI model categorizes the cleaned message.",
    },
  ];

  const classes = [
    {
      name: "Normal",
      swatch: "bg-ok",
      desc: "Standard conversational message.",
      example: '"Aku lagi di jalan, nanti kabari ya."',
    },
    {
      name: "Fraud",
      swatch: "bg-fraud",
      desc: "Phishing, fake prizes, illegal loans.",
      example: '"Selamat, PIN pemenang Anda 94AD653..."',
    },
    {
      name: "Promotion",
      swatch: "bg-promo-soft",
      desc: "Unsolicited commercial advertisement.",
      example: '"Dapatkan kuota 5GB hanya hari ini!"',
    },
  ];

  return (
    <div className="page stack">
      <header>
        <SplitHeading
          as="h1"
          scrub={false}
          className="display max-w-4xl text-5xl md:text-7xl"
        >
          Development of an Obfuscation-Resilient SMS Classification System
        </SplitHeading>
        <p className="mt-8 max-w-2xl text-xl text-ink-2">
          Check whether an Indonesian SMS is normal, fraud, or a promotion, even
          when scammers disguise the words.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button onClick={() => setCurrentPage("demo")}>Try the Demo</Button>
          <Button variant="ghost" onClick={() => setCurrentPage("method")}>
            How it Works
          </Button>
        </div>
      </header>

      <Section title="The Problem">
        <p className="mb-6 max-w-3xl text-ink-2">
          Smishing (SMS phishing) is a form of fraud where scammers pretend to
          be trusted parties like couriers, banks, or prize organizers.
          According to the Indonesian Anti-Scam Center (IASC), from Nov 2024 to
          Dec 2025, there were:
        </p>
        <Card lift={false} className="p-0">
          <dl className="divide-y-[1.5px] divide-ink">
            {stats.map((s) => (
              <div
                key={s.value}
                className="grid items-baseline gap-2 px-6 py-6 xl:grid-cols-[28rem_1fr] xl:gap-6"
              >
                <dt className="display text-4xl md:text-5xl">{s.value}</dt>
                <dd className="text-ink-2">{s.label}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <p className="mt-6 text-sm text-ink-2">
          *Note: These figures cover all digital financial fraud, not only SMS.
        </p>
      </Section>

      <Section title="Why Keyword Filters Fail">
        <p className="mb-6 max-w-3xl text-ink-2">
          Standard filters look for exact words. Scammers easily bypass them
          using <strong className="text-ink">obfuscation</strong>:
        </p>
        <Card lift={false}>
          <ul className="divide-y-[1.5px] divide-ink">
            {obfuscations.map((o) => (
              <li
                key={o.name}
                className="grid gap-2 py-4 first:pt-0 md:grid-cols-[14rem_1fr] md:gap-6"
              >
                <span className="text-ink-2">{o.name}</span>
                <span className="font-mono">
                  {o.from} <span className="text-ink-2">→</span>{" "}
                  <span className="bg-signal px-1.5 font-semibold text-ink">
                    {o.to}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 border-t-[1.5px] border-ink pt-6 text-sm text-ink-2">
            <strong className="text-ink">Analogy:</strong> It's like a security
            guard with a list of banned names letting someone through because
            they are wearing a fake mustache. Humans can still read the words,
            but the machine cannot match them.
          </p>
        </Card>
      </Section>

      <Section title="How SMS-Guard Works">
        <ol className="grid gap-6">
          {steps.map((s, i) => (
            <Card
              key={s.title}
              as="li"
              index={i}
              className="grid items-baseline gap-2 md:grid-cols-[6rem_1fr] md:gap-6"
            >
              <span className="display text-5xl text-signal-ink">{i + 1}</span>
              <div>
                <h3 className="display text-2xl">{s.title}</h3>
                <p className="mt-1 text-ink-2">{s.text}</p>
              </div>
            </Card>
          ))}
        </ol>
      </Section>

      <Section title="The Three Classes">
        <Card lift={false} className="p-0">
          <ul className="divide-y-[1.5px] divide-ink">
            {classes.map((c) => (
              <li
                key={c.name}
                className="grid gap-3 px-6 py-6 xl:grid-cols-[12rem_1fr_1fr] xl:items-baseline xl:gap-6"
              >
                <h3 className="display flex items-center gap-3 text-2xl">
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 border-[1.5px] border-ink ${c.swatch}`}
                  />
                  {c.name}
                </h3>
                <p className="text-ink-2">{c.desc}</p>
                <p className="font-mono text-sm">{c.example}</p>
              </li>
            ))}
          </ul>
        </Card>
      </Section>

      <Card lift={false} className="card-tint">
        <h2 className="display text-2xl">Project Status</h2>
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Tag tone="ok">COMPLETED</Tag>
            <span className="text-sm">Exploratory Data Analysis (EDA)</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Tag tone="promo">IN PROGRESS</Tag>
            <span className="text-sm">
              Normalization Module, Model Training, Evaluation
            </span>
          </div>
        </div>
        <p className="mt-6 text-xs text-ink-2">
          This is an academic prototype, not a production-ready public tool.
        </p>
      </Card>
    </div>
  );
}
