const FAQ = [
  {
    q: "Is this really free?",
    a: "Yes. There is no account and nothing to pay. Every Listening test is marked instantly, and all the Writing and Speaking sample answers are open to read.",
  },
  {
    q: "Are these official IELTS scores?",
    a: "No. Bandscope is an independent practice tool and is not affiliated with IELTS, the British Council, IDP or Cambridge. Every band shown is an estimate. Official results come only from an official test centre.",
  },
  {
    q: "How accurate are the band estimates?",
    a: "Your answers are marked against a fixed answer key, so your raw score is exact for this test. The conversion from raw score to band uses widely published indicative tables, and real tests vary slightly, so treat the band as a guide to your level, not a prediction.",
  },
  {
    q: "Can I take a Writing or Speaking test here?",
    a: "No. Listening is the only test. For Writing and Speaking, you can read questions with full sample answers, the ideas behind them and useful phrases.",
  },
  {
    q: "Should I learn the sample answers by heart?",
    a: "No. The real questions will be different, and examiners notice answers that were learned. Use the samples to see what to include, how to organise it and which phrases are useful, then practise with your own ideas.",
  },
  {
    q: "Where are my answers stored?",
    a: "Answers and reports are stored only in your browser's local storage. Nothing is stored on our servers. Clearing your browser data, using private browsing or switching devices will lose your progress.",
  },
  {
    q: "Are the test materials copied from real exams?",
    a: "No. All recordings, questions and sample answers were written for this site in the IELTS format. The listening audio is generated with an open-source speech synthesis model, so voices are less natural than in the real exam.",
  },
  {
    q: "Where do the daily Listening tests come from?",
    a: "Two new Listening tests are published every day. Each is written by AI in the IELTS format, checked automatically (every answer must be in the recording, in order and within the word limit), reviewed by a second, independent AI model, and recorded with British and North American voices. A test is published only if it passes every check, and each one stays for a day before a newer test replaces it. They are not reviewed by a person and are not calibrated, so bands are estimates.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-surface">
      {FAQ.map((item) => (
        <details key={item.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
            {item.q}
            <span aria-hidden className="text-ink-muted transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
