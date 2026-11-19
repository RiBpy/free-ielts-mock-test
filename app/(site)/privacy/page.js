export const metadata = { title: "Privacy and local data" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 leading-7 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy and local data</h1>
      <p className="mt-4 text-ink-soft">There are no accounts on this site, and it keeps no database of users, answers or reports.</p>

      <h2 className="mt-10 text-xl font-semibold">What is stored in your browser</h2>
      <p className="mt-2 text-ink-soft">
        Unfinished tests and finished reports are saved in your browser&apos;s local storage so you can recover a test after a reload and review reports
        later. News Today also remembers where you stopped listening and your playback speed. This data never leaves your device unless you submit it
        for evaluation. It is lost if you clear your browser data, use a private window or
        switch devices. You can delete it at any time from <a href="/reports" className="text-accent-700 underline">My reports</a>.
      </p>

      <h2 className="mt-10 text-xl font-semibold">What is sent for evaluation</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-ink-soft">
        <li>Listening and Reading: your answers are sent to this site&apos;s server to be marked, and are not stored.</li>
        <li>
          AI-generated tests: asking for a new test sends only the module name to the AI provider, never anything about you. The finished test is kept in
          your browser, with its answers encrypted so that they cannot be read before you submit.
        </li>
        <li>
          Writing: when you submit, your two responses are sent through this site&apos;s server to an AI provider for assessment. They are not stored by
          this site.
        </li>
        <li>
          Speaking: recordings stay in your browser tab during the test. Only if you choose to submit them are they uploaded, one at a time, to a
          speech-to-text provider. The resulting transcripts are then sent to an AI provider for assessment. This site does not store recordings or
          transcripts, and does not log their content.
        </li>
      </ul>
      <p className="mt-2 text-ink-soft">
        The AI and speech-to-text providers process the data under their own terms. If a site runs on a free tier, those terms may allow the provider to use submitted content to improve its services. Do not include personal information you would not want processed by a
        third party in your answers.
      </p>

      <h2 className="mt-10 text-xl font-semibold">Microphone</h2>
      <p className="mt-2 text-ink-soft">
        The Speaking test asks for microphone access so it can record your answers. The microphone is used only while a Speaking test is open, and you can
        revoke permission in your browser settings at any time.
      </p>
    </div>
  );
}
