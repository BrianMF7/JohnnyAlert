/*
 * Joshua
 *
 * This is the main screen with the campus map and the report form.
 * I hooked up the form so a submitted report gets a pin. I also added
 * the demo that shows what happens when three reports come in at once.
 */

/*
 * Geovani Tzul
 *
 * I changed the building field from a free-text input to a dropdown so every
 * report connects to a building the map already recognizes. I also added a
 * "Drop a precise pin" button — once you pick a building, you can drag a blue
 * dot on the map to mark an exact spot. I wrapped the report list that gets
 * passed to the map in useMemo so typing in the form doesn't cause the map to
 * redraw on every keystroke.
 *
 * useMemo — a React hook that skips recalculating a value until its inputs
 *           actually change, instead of running again on every render.
 * pickingLocation — the state flag that tracks whether the user is currently
 *                   dragging the precise pin on the map.
 */

"use client";

import { useMemo, useState } from "react";
import type { DemoReport, ReportForm } from "@/lib/concurrency/types";
import { HALLS, hallFor } from "@/lib/halls";
import Mapboxspot from "./mapboxspot";

type Category = "Use caution" | "Unverified" | "Maintenance";

type CampusReport = {
  id: string;
  title: string;
  place: string;
  detail: string;
  when: string;
  status: string;
  statusColor: string;
  chipBg: string;
  iconBg: string;
  iconFile: string;
  how: "button" | "map";
  lat?: number;
  lng?: number;
};

type DemoDraft = ReportForm & {
  detail: string;
  category: Category;
  lat?: number;
  lng?: number;
};

const CAMPUS: DemoDraft[] = [
  {
    title: "Slippery walkway",
    place: "D’Angelo Center",
    how: "button",
    category: "Use caution",
    detail: "Wet pavement near the west entrance after rain. Walk carefully and use the main entrance if needed.",
  },
  {
    title: "Bicycle reported missing",
    place: "St. Augustine Hall",
    how: "map",
    category: "Unverified",
    detail: "A bicycle was reported missing beside the hall.",
  },
  {
    title: "Path light not working",
    place: "St. Albert Hall",
    how: "button",
    category: "Maintenance",
    detail: "The path light beside the library is out. The walkway is difficult to see after dark.",
  },
];

const DEMO: DemoDraft[] = [
  {
    title: "Water fountain not running",
    place: "Marillac Hall",
    how: "button",
    category: "Maintenance",
    detail: "The fountain by the main stairs is dry.",
  },
  {
    title: "Loose handrail",
    place: "St. John Hall",
    how: "map",
    category: "Use caution",
    detail: "The handrail on the front steps shifts when you hold it.",
  },
  {
    title: "Side door won't latch",
    place: "University Library",
    how: "button",
    category: "Unverified",
    detail: "The side door by the reading room does not stay closed.",
  },
];

function look(category: Category) {
  if (category === "Maintenance") {
    return {
      status: "Maintenance",
      statusColor: "text-[#c92338]",
      chipBg: "bg-[#fff0f2]",
      iconBg: "bg-[#fff0f2]",
      iconFile: "/icons/wrenchpin.svg",
    };
  }
  if (category === "Use caution") {
    return {
      status: "Use caution",
      statusColor: "text-[#86500c]",
      chipBg: "bg-[#fff3db]",
      iconBg: "bg-[#fff3db]",
      iconFile: "/icons/alert.svg",
    };
  }
  return {
    status: "Unverified",
    statusColor: "text-[#86500c]",
    chipBg: "bg-[#fff3db]",
    iconBg: "bg-[#fff3db]",
    iconFile: "/icons/alert.svg",
  };
}

function toReport(draft: DemoDraft, id: string, when: string): CampusReport {
  return {
    id,
    title: draft.title.trim(),
    place: draft.place.trim(),
    detail: draft.detail.trim(),
    when,
    how: draft.how,
    lat: draft.lat,
    lng: draft.lng,
    ...look(draft.category),
  };
}

function lineFor(draft: DemoDraft) {
  return draft.title.trim() + " at " + draft.place.trim();
}

function ReportCard(props: { item: CampusReport; onOpen?: () => void; chevron?: boolean }) {
  const item = props.item;
  return (
    <button
      type="button"
      onClick={props.onOpen}
      className="relative h-[112px] w-full rounded-[16px] border border-[#e1e7e3] bg-white text-left"
    >
      <span className={"absolute left-[13px] top-[15px] flex h-[40px] w-[40px] items-center justify-center rounded-[12px] " + item.iconBg}>
        <img src={item.iconFile} alt="" width={24} height={24} />
      </span>
      <span className="absolute left-[65px] top-[13px] right-[40px] truncate text-[15px] font-semibold leading-[21px] text-[#172823]">{item.title}</span>
      <span className="absolute left-[65px] top-[38px] right-[16px] truncate text-[13px] leading-[18px] text-[#65736d]">{item.place}</span>
      <span className="absolute left-[65px] top-[61px] right-[16px] truncate text-[11px] leading-[15px] text-[#65736d]">{item.when}</span>
      <span className={"absolute left-[65px] top-[81px] text-[11px] font-medium leading-[15px] " + item.statusColor}>{item.status}</span>
      {props.chevron ? <img src="/icons/chevron.svg" alt="" width={18} height={18} className="absolute right-[19px] top-[21px]" /> : null}
    </button>
  );
}

const inputClass = "h-[40px] w-full rounded-[10px] border border-[#e1e7e3] bg-white px-[12px] text-[14px] text-[#172823]";

export function CampusApp() {
  const [reports, setReports] = useState<CampusReport[]>(function () {
    return CAMPUS.map(function (draft, index) {
      const when = index === 0 ? "5 min ago  •  Community report" : index === 1 ? "18 min ago  •  Community report" : "34 min ago  •  Community report";
      return toReport(draft, "seed-" + index, when);
    });
  });
  const [oneAtATime, setOneAtATime] = useState<CampusReport[]>([]);
  const [demoResult, setDemoResult] = useState<DemoReport | null>(null);
  const [screen, setScreen] = useState<"list" | "details" | "submit" | "published">("list");
  const [selected, setSelected] = useState<CampusReport | null>(null);
  const [form, setForm] = useState<DemoDraft>({
    title: "",
    place: "",
    how: "button",
    category: "Maintenance",
    detail: "",
  });
  const [justPosted, setJustPosted] = useState<CampusReport | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pickingLocation, setPickingLocation] = useState(false);

  const mapReports = useMemo(function () {
    return reports.map(function (item) {
      return {
        id: item.id,
        title: item.title,
        place: item.place,
        status: item.status,
        pin: item.status === "Maintenance" ? "#c92338" : "#86500c",
        iconFile: item.iconFile,
        lat: item.lat,
        lng: item.lng,
      };
    });
  }, [reports]);

  function openReport(item: CampusReport) {
    setSelected(item);
    setScreen("details");
  }

  function submitOne(index: number) {
    const draft = DEMO[index];
    if (draft.title.trim() === "" || draft.place.trim() === "") {
      setError("Each report needs a title and a place.");
      return;
    }
    setError("");
    const saved = toReport(draft, "one-" + Date.now() + "-" + index, "Just now  •  Submitted alone");
    setOneAtATime(function (current) {
      return current.concat(saved);
    });
    setReports(function (current) {
      return [saved].concat(current);
    });
    setSelected(saved);
  }

  async function submitAll() {
    const ready = DEMO.every(function (draft) {
      return draft.title.trim() !== "" && draft.place.trim() !== "";
    });
    if (!ready) {
      setError("Each report needs a title and a place.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reports: DEMO.map(function (draft) {
            return { title: draft.title.trim(), place: draft.place.trim(), how: draft.how };
          }),
        }),
      });
      const data = (await response.json()) as DemoReport & { error?: string };
      if (!response.ok) throw new Error(data.error || "The demo route returned " + response.status);
      const posted = data.raceFixed.saved
        .map(function (line, index) {
          const draft = DEMO.find(function (item) {
            return lineFor(item) === line;
          });
          if (!draft) return null;
          return toReport(draft, "all-" + Date.now() + "-" + index, "Just now  •  Community report");
        })
        .filter(function (item): item is CampusReport {
          return item !== null;
        });
      setReports(function (current) {
        return posted.concat(current);
      });
      if (posted[0]) setSelected(posted[0]);
      setDemoResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The demo failed.");
    } finally {
      setBusy(false);
    }
  }

  function publishReport() {
    if (form.place === "" || form.title.trim() === "" || form.detail.trim() === "") {
      setError("Choose a campus building, add a title, and describe what happened.");
      return;
    }
    setError("");
    const saved = toReport(form, "report-" + Date.now(), "Just now  •  Community report");
    setReports(function (current) {
      return [saved].concat(current);
    });
    setJustPosted(saved);
    setSelected(saved);
    setScreen("published");
    setPickingLocation(false);
    setForm({ title: "", place: "", how: "button", category: "Maintenance", detail: "" });
  }

  function savedCards(lines: string[]) {
    return lines.map(function (line, index) {
      const draft = DEMO.find(function (item) {
        return lineFor(item) === line;
      });
      if (!draft) return null;
      return toReport(draft, "saved-" + index + "-" + line, "Submitted with the other two");
    });
  }

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <header className="flex h-[88px] items-center border-b border-[#e1e7e3] px-[28px]">
        <div className="flex h-[40px] w-[40px] items-center justify-center rounded-[12px] bg-[#c92338]">
          <img src="/icons/shield.svg" alt="" width={24} height={24} />
        </div>
        <div className="ml-[14px]">
          <p className="text-[20px] font-bold leading-[29px] text-[#172823]">Campus watch</p>
          <p className="text-[10px] font-semibold leading-[15px] tracking-[0.02em] text-[#65736d]">ST. JOHN’S UNIVERSITY</p>
        </div>
        <div className="ml-[120px] flex h-[28px] w-[180px] items-center justify-between rounded-[8px] bg-[#f5f7f5] px-[10px]">
          <span className="text-[12px] font-medium text-[#172823]">Queens campus</span>
          <img src="/icons/pin.svg" alt="" width={16} height={16} />
        </div>
        <div className="ml-[18px] flex h-[28px] items-center rounded-[8px] bg-[#fff3db] px-[10px]">
          <span className="text-[12px] font-medium text-[#86500c]">Demo data</span>
        </div>
        <a href="tel:911" className="ml-auto flex h-[44px] items-center gap-[10px] px-[12px]">
          <img src="/icons/phone.svg" alt="" width={20} height={20} />
          <span className="text-[13px] font-medium text-[#65736d]">Emergency? Call 911</span>
        </a>
        <button
          type="button"
          onClick={function () {
            setError("");
            setScreen("submit");
          }}
          className="ml-[16px] h-[48px] w-[180px] rounded-[14px] bg-[#c92338] text-[15px] font-semibold text-white"
        >
          Report an issue
        </button>
      </header>

      <div className="flex h-[calc(100vh-88px)] min-h-0">
        <nav className="flex w-[80px] flex-col items-center border-r border-[#e1e7e3] py-[28px]">
          <button
            type="button"
            onClick={function () {
              setScreen("list");
            }}
            className={"flex h-[64px] w-[48px] flex-col items-center justify-center rounded-[12px] " + (screen === "list" || screen === "details" ? "bg-[#fff0f2]" : "")}
          >
            <img src="/icons/map.svg" alt="" width={24} height={24} />
            <span className={"mt-[4px] text-[11px] font-medium " + (screen === "list" || screen === "details" ? "text-[#c92338]" : "text-[#65736d]")}>Map</span>
          </button>
          <button
            type="button"
            onClick={function () {
              setError("");
              setScreen("submit");
            }}
            className={"mt-[20px] flex h-[64px] w-[48px] flex-col items-center justify-center rounded-[12px] " + (screen === "submit" || screen === "published" ? "bg-[#fff0f2]" : "")}
          >
            <img src="/icons/plus.svg" alt="" width={24} height={24} />
            <span className={"mt-[4px] text-[11px] font-medium " + (screen === "submit" || screen === "published" ? "text-[#c92338]" : "text-[#65736d]")}>Report</span>
          </button>
          <a
            href="https://www.stjohns.edu/my-st-johns/public-safety"
            target="_blank"
            rel="noreferrer"
            className="mt-auto flex h-[64px] w-[48px] flex-col items-center justify-center rounded-[12px] bg-[#f5f7f5]"
          >
            <img src="/icons/shieldgray.svg" alt="" width={24} height={24} />
            <span className="mt-[4px] text-[11px] font-medium text-[#65736d]">Safety</span>
          </a>
        </nav>

        <section className="flex w-[400px] flex-col gap-[20px] overflow-y-auto border-r border-[#e1e7e3] p-[28px]">
          {screen === "details" && selected ? (
            <Details item={selected} onBack={function () { setScreen("list"); }} />
          ) : null}

          {screen === "submit" ? (
            <SubmitForm
              form={form}
              error={error}
              pickingLocation={pickingLocation}
              pinnedLngLat={form.lng !== undefined && form.lat !== undefined ? [form.lng, form.lat] : undefined}
              onChange={function (patch) {
                if (patch.place !== undefined) {
                  const hall = hallFor(patch.place ?? "");
                  setForm(function (current) { return { ...current, ...patch, lat: hall?.lat, lng: hall?.lng }; });
                  setPickingLocation(false);
                } else {
                  setForm(function (current) { return { ...current, ...patch }; });
                }
              }}
              onCancel={function () { setError(""); setPickingLocation(false); setScreen("list"); }}
              onTogglePick={function () { setPickingLocation(function (v) { return !v; }); }}
              onSubmit={publishReport}
            />
          ) : null}

          {screen === "published" && justPosted ? (
            <Published
              item={justPosted}
              onSee={function () { openReport(justPosted); }}
              onBack={function () { setScreen("list"); }}
            />
          ) : null}

          {screen === "list" ? (
            <ListScreen
              reports={reports}
              oneAtATime={oneAtATime}
              demoResult={demoResult}
              error={error}
              busy={busy}
              onOpen={openReport}
              onSubmitOne={submitOne}
              onSubmitAll={submitAll}
              onReport={function () { setError(""); setScreen("submit"); }}
              savedCards={savedCards}
            />
          ) : null}
        </section>

        <section className="relative min-h-0 flex-1 bg-[#ecf1eb]">
          <div className="absolute inset-0">
            <Mapboxspot
              reports={mapReports}
              selectedId={selected ? selected.id : null}
              onOpen={function (id) {
                const item = reports.find(function (report) {
                  return report.id === id;
                });
                if (item) openReport(item);
              }}
              pickMode={screen === "submit" && pickingLocation && Boolean(form.place)}
              pickLngLat={form.lng !== undefined && form.lat !== undefined ? [form.lng, form.lat] : undefined}
              onPickLocation={function (lng, lat) {
                setForm(function (prev) { return { ...prev, lng, lat }; });
              }}
            />
          </div>
          <div className="pointer-events-none absolute left-[24px] top-[24px] z-30 h-[68px] w-[292px] rounded-[14px] bg-white px-[16px] py-[11px]">
            <p className="text-[18px] font-semibold leading-[26px] text-[#172823]">St. John’s University</p>
            <p className="text-[12px] leading-[17px] text-[#65736d]">Queens, New York</p>
          </div>
          <div className="pointer-events-none absolute right-[24px] top-[24px] z-30 flex h-[64px] w-[48px] flex-col items-center rounded-[14px] bg-white pt-[7px]">
            <span className="text-[13px] font-bold leading-[19px]">N</span>
            <img src="/icons/northarrow.svg" alt="" width={20} height={20} />
          </div>
          <div className="pointer-events-none absolute bottom-[62px] left-[24px] z-30 h-[80px] w-[264px] rounded-[14px] bg-white px-[16px] py-[11px]">
            <div className="flex items-center gap-[10px]">
              <span className="h-[10px] w-[10px] rounded-full bg-[#86500c]" />
              <span className="text-[12px] font-medium">Community report</span>
            </div>
            <div className="mt-[16px] flex items-center gap-[10px]">
              <span className="h-[10px] w-[10px] rounded-full bg-[#2868c6]" />
              <span className="text-[12px] font-medium">Demo location</span>
            </div>
          </div>
          <p className="pointer-events-none absolute bottom-[18px] left-[24px] z-30 text-[11px] text-[#65736d]">Simplified campus map • Not for navigation</p>
          <p className="pointer-events-none absolute bottom-[18px] right-[24px] z-30 text-[10px] text-[#65736d]">Based on St. John’s University campus map</p>
        </section>
      </div>
    </main>
  );
}

function whenLabel(index: number) {
  if (index === 0) return "5 min ago  •  Community report";
  if (index === 1) return "18 min ago  •  Community report";
  return "34 min ago  •  Community report";
}

function ListScreen(props: {
  reports: CampusReport[];
  oneAtATime: CampusReport[];
  demoResult: DemoReport | null;
  error: string;
  busy: boolean;
  onOpen: (item: CampusReport) => void;
  onSubmitOne: (index: number) => void;
  onSubmitAll: () => void;
  onReport: () => void;
  savedCards: (lines: string[]) => Array<CampusReport | null>;
}) {
  const raceCards = props.demoResult ? props.savedCards(props.demoResult.raceBroken.saved) : [];
  const fixedCards = props.demoResult ? props.savedCards(props.demoResult.raceFixed.saved) : [];

  return (
    <>
      <div>
        <h1 className="text-[28px] font-bold leading-[41px] text-[#172823]">
          What’s happening
          <br />
          on campus?
        </h1>
        <p className="mt-[4px] text-[13px] leading-[19px] text-[#65736d]">Stay aware. Look out for each other.</p>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-semibold text-[#172823]">Recent reports</h2>
        <span className="text-[12px] font-medium text-[#65736d]">{props.reports.length} reports</span>
      </div>

      <div className="flex flex-col gap-[12px]">
        {props.reports.map(function (item, index) {
          return <ReportCard key={item.id} item={item} chevron={index === 0} onOpen={function () { props.onOpen(item); }} />;
        })}
      </div>

      <div className="flex gap-[12px] rounded-[12px] bg-[#f5f7f5] px-[14px] py-[14px]">
        <img src="/icons/shieldnote.svg" alt="" width={20} height={20} className="mt-[1px]" />
        <p className="text-[13px] leading-[19px] text-[#65736d]">Community reports are not verified emergency alerts.</p>
      </div>

      <button type="button" onClick={props.onReport} className="h-[52px] w-full rounded-[14px] bg-[#c92338] text-[15px] font-semibold text-white">
        Report an issue
      </button>

      <div className="flex flex-col gap-[12px]">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-[#172823]">3 reports at once</h2>
          <span className="text-[12px] font-medium text-[#65736d]">3 reports</span>
        </div>
        <p className="text-[13px] leading-[19px] text-[#65736d]">Send one of these, or send all three together.</p>

        {DEMO.map(function (draft, index) {
          const preview = toReport(draft, "draft-" + index, whenLabel(index));
          return (
            <div key={draft.title} className="flex flex-col gap-[8px]">
              <ReportCard item={preview} chevron={index === 0} onOpen={function () { props.onOpen(preview); }} />
              <button
                type="button"
                onClick={function () { props.onSubmitOne(index); }}
                className="h-[40px] rounded-[14px] border border-[#e1e7e3] text-[13px] font-semibold text-[#172823]"
              >
                Submit this report
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={props.onSubmitAll}
          disabled={props.busy}
          className="h-[48px] rounded-[14px] bg-[#172823] text-[14px] font-semibold text-white disabled:opacity-60"
        >
          {props.busy ? "3 students are submitting..." : "Submit all 3 at once"}
        </button>
        {props.error ? <p className="text-[13px] text-[#c92338]">{props.error}</p> : null}

        {props.oneAtATime.length > 0 ? (
          <div className="flex flex-col gap-[8px]">
            <h3 className="text-[14px] font-semibold">Submitted one at a time</h3>
            <p className="text-[12px] leading-[18px] text-[#65736d]">One submit always lands. These are also in Recent reports.</p>
            {props.oneAtATime.map(function (item, index) {
              return <ReportCard key={item.id} item={item} chevron={index === 0} onOpen={function () { props.onOpen(item); }} />;
            })}
          </div>
        ) : null}

        {props.demoResult ? (
          <div className="flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[8px]">
              <h3 className="text-[14px] font-semibold">Together, without waiting</h3>
              <p className="text-[12px] leading-[18px] text-[#65736d]">
                3 students submitted. The list kept {props.demoResult.raceBroken.actual}.
              </p>
              {raceCards.every(function (item) { return item === null; }) ? (
                <p className="text-[13px]">Nothing was saved.</p>
              ) : (
                raceCards.map(function (item, index) {
                  if (!item) return null;
                  return <ReportCard key={item.id + index} item={item} chevron={index === 0} onOpen={function () { props.onOpen(item); }} />;
                })
              )}
            </div>
            <div className="flex flex-col gap-[8px]">
              <h3 className="text-[14px] font-semibold">Together, waiting a turn</h3>
              <p className="text-[12px] leading-[18px] text-[#65736d]">
                3 students submitted. The list kept {props.demoResult.raceFixed.actual}.
              </p>
              {fixedCards.map(function (item, index) {
                if (!item) return null;
                return <ReportCard key={"fixed-" + item.id + index} item={item} chevron={index === 0} onOpen={function () { props.onOpen(item); }} />;
              })}
            </div>
            <div className="flex flex-col gap-[6px] text-[12px] leading-[18px] text-[#65736d]">
              <p>
                Opposite order: {props.demoResult.deadlockBroken.finished} of 3 finished. The list shows {props.demoResult.deadlockBroken.actual}.
              </p>
              <p>
                Same order: {props.demoResult.deadlockFixed.finished} of 3 finished. The list shows {props.demoResult.deadlockFixed.actual}.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <p className="text-[11px] leading-[16px] text-[#65736d]">Mock reports for demonstration only.</p>
    </>
  );
}

function Details(props: { item: CampusReport; onBack: () => void }) {
  const item = props.item;
  return (
    <>
      <button type="button" onClick={props.onBack} className="flex items-center gap-[8px] text-[14px] font-medium text-[#65736d]">
        <span aria-hidden="true">‹</span>
        All campus reports
      </button>
      <span className={"flex h-[48px] w-[48px] items-center justify-center rounded-[14px] " + item.iconBg}>
        <img src={item.iconFile} alt="" width={24} height={24} />
      </span>
      <h1 className="text-[32px] font-bold leading-[38px] text-[#172823]">{item.title}</h1>
      <div className="flex gap-[8px]">
        <span className={"rounded-full px-[10px] py-[4px] text-[12px] font-medium " + item.chipBg + " " + item.statusColor}>{item.status}</span>
        <span className="rounded-full bg-[#f5f7f5] px-[10px] py-[4px] text-[12px] font-medium text-[#65736d]">Community report</span>
      </div>
      <div>
        <p className="text-[15px] font-semibold">{item.place}</p>
        <p className="mt-[4px] text-[13px] text-[#65736d]">{item.when}</p>
      </div>
      <div>
        <h2 className="text-[16px] font-semibold">What was reported</h2>
        <p className="mt-[8px] text-[15px] leading-[22px] text-[#172823]">{item.detail}</p>
      </div>
      <div className="flex gap-[12px] rounded-[12px] bg-[#fff8e8] px-[14px] py-[14px]">
        <img src="/icons/alert.svg" alt="" width={20} height={20} className="mt-[1px]" />
        <p className="text-[13px] leading-[19px] text-[#86500c]">
          This is a community report, not a verified emergency alert. Conditions may have changed.
        </p>
      </div>
    </>
  );
}

function SubmitForm(props: {
  form: DemoDraft;
  error: string;
  pickingLocation: boolean;
  pinnedLngLat?: [number, number];
  onChange: (patch: Partial<DemoDraft>) => void;
  onCancel: () => void;
  onTogglePick: () => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <button type="button" onClick={props.onCancel} className="flex items-center gap-[8px] text-[14px] font-medium text-[#65736d]">
        <span aria-hidden="true">‹</span>
        Cancel
      </button>
      <h1 className="text-[28px] font-bold leading-[34px]">Submit a report</h1>
      <p className="rounded-[10px] bg-[#fff3db] px-[12px] py-[8px] text-[12px] font-medium text-[#86500c]">
        Demo report • It stays on this page only
      </p>
      <label className="flex flex-col gap-[6px] text-[13px] text-[#65736d]">
        Category
        <select
          value={props.form.category}
          onChange={function (event) {
            const value = event.target.value;
            const category: Category = value === "Maintenance" || value === "Use caution" ? value : "Unverified";
            props.onChange({ category });
          }}
          className={inputClass}
        >
          <option>Use caution</option>
          <option>Unverified</option>
          <option>Maintenance</option>
        </select>
      </label>
      <label className="flex flex-col gap-[6px] text-[13px] text-[#65736d]">
        Report title
        <input value={props.form.title} onChange={function (event) { props.onChange({ title: event.target.value }); }} className={inputClass} />
      </label>
      <label className="flex flex-col gap-[6px] text-[13px] text-[#65736d]">
        What’s happening?
        <textarea
          value={props.form.detail}
          onChange={function (event) { props.onChange({ detail: event.target.value }); }}
          className="min-h-[88px] w-full rounded-[10px] border border-[#e1e7e3] px-[12px] py-[10px] text-[14px] text-[#172823]"
        />
      </label>
      <label className="flex flex-col gap-[6px] text-[13px] text-[#65736d]">
        Location
        <span className="rounded-[12px] bg-[#eef6ef] px-[12px] py-[10px]">
          <select
            value={props.form.place}
            onChange={function (event) { props.onChange({ place: event.target.value }); }}
            className="h-[36px] w-full bg-transparent text-[14px] font-semibold text-[#172823] outline-none"
          >
            <option value="">Choose a building</option>
            {HALLS.map(function (hall) {
              return <option key={hall.name} value={hall.name}>{hall.name}</option>;
            })}
          </select>
          {props.form.place ? (
            <button
              type="button"
              onClick={props.onTogglePick}
              className="mt-[6px] text-[12px] font-medium text-[#2868c6]"
            >
              {props.pickingLocation ? "✓ Dragging pin on map — drag to adjust" : "Drop a precise pin →"}
            </button>
          ) : null}
          {props.pinnedLngLat ? (
            <span className="mt-[4px] block text-[11px] text-[#65736d]">
              Pinned: {props.pinnedLngLat[1].toFixed(5)}, {props.pinnedLngLat[0].toFixed(5)}
            </span>
          ) : null}
          <span className="block text-[12px] text-[#65736d]">Demo location • precise GPS not shared</span>
        </span>
      </label>
      <p className="text-[12px] text-[#65736d]">Your name is not shown publicly.</p>
      <button type="button" onClick={props.onSubmit} className="h-[48px] w-full rounded-[14px] bg-[#c92338] text-[15px] font-semibold text-white">
        Submit report
      </button>
      {props.error ? <p className="text-[13px] text-[#c92338]">{props.error}</p> : null}
      <p className="text-[12px] leading-[18px] text-[#65736d]">
        For immediate danger, call 911. This report is not sent to emergency services.
      </p>
      <p className="text-[11px] text-[#65736d]">Demo only • No live GPS or report storage</p>
    </>
  );
}

function Published(props: { item: CampusReport; onSee: () => void; onBack: () => void }) {
  return (
    <>
      <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#e7f6ea] text-[28px] text-[#1f7a45]">✓</div>
      <h1 className="text-[28px] font-bold leading-[34px]">Your report is on the map</h1>
      <p className="text-[14px] leading-[21px] text-[#65736d]">
        Other students on this page can see it in Recent reports. It is a community report, not an emergency alert.
      </p>
      <ReportCard item={props.item} onOpen={props.onSee} />
      <button type="button" onClick={props.onSee} className="h-[48px] w-full rounded-[14px] bg-[#c92338] text-[15px] font-semibold text-white">
        View report
      </button>
      <button type="button" onClick={props.onBack} className="h-[44px] w-full rounded-[14px] border border-[#e1e7e3] text-[14px] font-semibold">
        Back to reports
      </button>
    </>
  );
}
