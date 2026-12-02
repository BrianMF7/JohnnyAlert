import Link from "next/link";
import { readSnippets } from "@/lib/concurrency/snippets";
import { CodeFigure } from "./code-shot";

export const metadata = {
  title: "Code explained | Campus watch",
  description: "The code that runs when three students submit a report at once.",
};

export default function ThreadsPage() {
  const snippets = readSnippets();

  return (
    <main className="mx-auto flex min-h-screen max-w-[760px] flex-col gap-[28px] px-[28px] py-[32px]">
      <Link href="/" className="text-[13px] font-medium text-[#c92338]">
        Back to the map
      </Link>

      <div>
        <p className="text-[12px] font-semibold tracking-[0.02em] text-[#65736d]">CODE EXPLAINED</p>
        <h1 className="mt-[6px] text-[32px] font-bold leading-[40px]">3 students submit at once</h1>
        <p className="mt-[10px] text-[15px] leading-[23px] text-[#65736d]">
          The pictures below are the real functions in lib/concurrency/worker.ts. On the map, the Demo
          section has three different reports. Send one, or all three, and each one that lands gets a pin.
        </p>
      </div>

      <section className="flex flex-col gap-[12px]">
        <h2 className="text-[20px] font-semibold">Race: two reports get erased</h2>
        <p className="text-[15px] leading-[23px] text-[#65736d]">
          Each student reads how many reports are on the list, pauses, then writes into that spot.
          All three read 0, so all three write into the first spot. Two reports disappear. The app still finishes.
        </p>
        <CodeFigure shot={snippets.raceBroken} />
      </section>

      <section className="flex flex-col gap-[12px]">
        <h2 className="text-[20px] font-semibold">Race fix: wait your turn</h2>
        <p className="text-[15px] leading-[23px] text-[#65736d]">
          The list is locked before the read and unlocked after the write. The next student cannot start
          until the person ahead has stored their report. All three stay on the list.
        </p>
        <CodeFigure shot={snippets.raceFixed} />
      </section>

      <section className="flex flex-col gap-[12px]">
        <h2 className="text-[20px] font-semibold">Deadlock: submit never finishes</h2>
        <p className="text-[15px] leading-[23px] text-[#65736d]">
          Saving a report needs the list and the number. The Report button takes the list, then the number.
          The map takes the number, then the list. Each side waits for the thing the other side is holding,
          so nothing is saved. Keep one report on Map and one on Report button or this freeze will not happen.
        </p>
        <CodeFigure shot={snippets.deadlockBroken} />
      </section>

      <section className="flex flex-col gap-[12px]">
        <h2 className="text-[20px] font-semibold">Deadlock fix: same order</h2>
        <p className="text-[15px] leading-[23px] text-[#65736d]">
          The map takes the list first, then the number, same as the button. Nobody waits forever.
          All three reports show up.
        </p>
        <CodeFigure shot={snippets.deadlockFixed} />
      </section>

      <section className="flex flex-col gap-[12px]">
        <h2 className="text-[17px] font-semibold">How a turn is taken</h2>
        <p className="text-[15px] leading-[23px] text-[#65736d]">
          A lock is a shared 0 or 1. 0 means free. The pause is what lets the other students slip in
          between the read and the write.
        </p>
        <CodeFigure shot={snippets.helpers} />
      </section>
    </main>
  );
}
