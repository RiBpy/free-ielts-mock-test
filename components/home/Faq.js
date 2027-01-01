const FAQ = [
  {
    q: "Is this really free?",
    a: "Yes. Every test can be taken without an account, and Listening is marked instantly at no cost. Writing and Speaking feedback uses AI services with a limited free allowance, so the number of evaluations per hour is limited. You will always be told before anything is sent for evaluation.",
  },
  {
    q: "Are these official IELTS scores?",
    a: "No. Bandscope is an independent practice tool and is not affiliated with IELTS, the British Council, IDP or Cambridge. Every band shown is an estimate. Official results come only from an official test centre.",
  },
  {
    q: "How accurate are the band estimates?",
    a: "Listening answers are marked against a fixed answer key, so your raw score is exact for this test. The conversion from raw score to band uses widely published indicative tables, and real tests vary slightly. Writing and Speaking bands are produced by an AI model applying the public band descriptors. They have not been validated against certified examiners, so treat them as a guide to your strengths and weaknesses, not a prediction.",
  },
  {
    q: "Why doesn't my Speaking report include a pronunciation score?",
    a: "Pronunciation cannot be judged reliably from a text transcript, so the report says it was not assessed instead of guessing. Because it is one of four equally weighted criteria, no overall Speaking band is calculated either. You get bands for the other three criteria.",
  },
  {
    q: "Where are my answers and recordings stored?",
    a: "Answers and reports are stored only in your browser's local storage. Nothing is stored on our servers. Speaking recordings stay in the open browser tab and are uploaded to the transcription service only when you choose to submit them. Clearing your browser data, using private browsing or switching devices will lose your progress.",
  },
  {
    q: "Are the test materials copied from real exams?",
    a: "No. All recordings, questions and prompts were written for this site in the IELTS format. The listening audio and the Speaking examiner are generated with an open-source speech synthesis model, so voices are less natural than in the real exam.",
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
