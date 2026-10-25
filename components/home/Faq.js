const FAQ = [
  {
    q: "Is this really free?",
    a: "Yes. Every test can be taken without an account, and Listening and Reading are marked instantly in your browser session at no cost. Writing and Speaking feedback uses a paid AI service, so the site operator may limit how many evaluations can be requested. You will always be told before anything is sent for evaluation.",
  },
  {
    q: "Are these official IELTS scores?",
    a: "No. Bandscope is an independent practice tool and is not affiliated with IELTS, the British Council, IDP or Cambridge. Every band shown is an estimate. Official results come only from an official test centre.",
  },
  {
    q: "How accurate are the band estimates?",
    a: "Listening and Reading answers are marked against a fixed answer key, so your raw score is exact for this test. The conversion from raw score to band uses widely published indicative tables, and real tests vary slightly. Writing and Speaking bands are produced by an AI model applying the public band descriptors. They have not been validated against certified examiners, so treat them as a guide to your strengths and weaknesses, not a prediction.",
  },
  {
    q: "Why doesn't my Speaking report include a pronunciation score?",
    a: "Pronunciation cannot be judged reliably from a text transcript. Unless the site has a dedicated audio pronunciation-assessment service configured, the report says pronunciation was not assessed instead of guessing, and it does not calculate an overall Speaking band from three criteria.",
  },
  {
    q: "Where are my answers and recordings stored?",
    a: "Answers and reports are stored only in your browser's local storage. Nothing is stored on our servers. Speaking recordings stay in the open browser tab and are uploaded to the transcription service only when you choose to submit them. Clearing your browser data, using private browsing or switching devices will lose your progress.",
  },
  {
    q: "Are the test materials copied from real exams?",
    a: "No. All passages, recordings, questions and prompts were written for this site in the IELTS format. The listening audio is generated with an open-source speech synthesis model, so voices are less natural than in the real exam.",
  },
  {
    q: "Will I get the same test every time?",
    a: "No. There are several ready-made tests for each module, and Random new test picks one you have not taken in this browser. New AI test writes a completely new test for you each time, with its own passages, recordings, questions and prompts. AI-generated tests are checked automatically (every answer must appear in the passage or recording), but they are not reviewed by a person, and their Listening audio is read aloud by your browser's built-in voices.",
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
