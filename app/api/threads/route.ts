/*
 * Joshua
 *
 * This is where the app sends the three reports for the demo.
 * I made it check that each report has what it needs, then run the demo
 * and send back which reports got saved.
 */

import { NextResponse } from "next/server";
import { runAll, type ReportInput } from "@/lib/concurrency/run-demo";

function isReport(value: unknown): value is ReportInput {
  if (!value || typeof value !== "object") return false;
  const report = value as ReportInput;
  return (
    typeof report.title === "string" &&
    report.title.trim() !== "" &&
    typeof report.place === "string" &&
    report.place.trim() !== "" &&
    (report.how === "button" || report.how === "map")
  );
}

export async function POST(request: Request) {
  const body = (await request.json()) as { reports?: unknown };
  const reports = body.reports;

  if (!Array.isArray(reports) || reports.length !== 3 || !reports.every(isReport)) {
    return NextResponse.json(
      { error: "Send 3 reports. Each one needs a title, a place, and button or map." },
      { status: 400 },
    );
  }

  const clean = reports.map(function (report) {
    return {
      title: report.title.trim(),
      place: report.place.trim(),
      how: report.how,
    };
  });

  return NextResponse.json(await runAll(clean));
}
