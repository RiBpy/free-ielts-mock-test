export const metadata = { title: "Privacy and local data" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 leading-7 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy and local data</h1>
      <p className="mt-4 text-ink-soft">There are no accounts on this site, and it keeps no database of users, answers or reports.</p>

      <h2 className="mt-10 text-xl font-semibold">What is stored in your browser</h2>
      <p className="mt-2 text-ink-soft">
        Unfinished tests and finished reports are saved in your browser&apos;s local storage so you can recover a test after a reload and review reports
        later. It is lost if you clear your browser data, use a private window or
        switch devices. You can delete it at any time from <a href="/reports" className="text-accent-700 underline">My reports</a>.
      </p>

      <h2 className="mt-10 text-xl font-semibold">What is sent to our server</h2>
      <p className="mt-2 text-ink-soft">
        When you submit a Listening test, your answers are sent to this site&apos;s server to be marked. They are not stored, and they are not sent to anyone
        else. The Writing and Speaking samples are ordinary pages to read: they collect nothing, and the site never uses your microphone.
      </p>
    </div>
  );
}
