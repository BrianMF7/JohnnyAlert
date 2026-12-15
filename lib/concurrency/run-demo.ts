/*
 * Joshua
 *
 * This file runs the demo. I start three workers, one for each student
 * sending a report, and count what got saved after each run.
 */

// Three students submit one report each, four times.
// Broken submit, fixed submit, stuck submit, unstuck submit.

import { Worker } from "node:worker_threads";
import path from "node:path";
import type { DemoReport, StepResult, ThreadNote } from "./types";

const workerPath = path.join(process.cwd(), "lib", "concurrency", "worker.ts");

type Job = "race-broken" | "race-fixed" | "deadlock-broken" | "deadlock-fixed";

export type ReportInput = {
  title: string;
  place: string;
  how: "button" | "map";
};

function savedReports(slots: Int32Array, reports: ReportInput[]) {
  const saved: string[] = [];
  for (let i = 0; i < reports.length; i++) {
    const id = slots[i];
    if (id === 0) continue;
    const report = reports[id - 1];
    saved.push(report.title + " at " + report.place);
  }
  return saved;
}

function runJob(job: Job, reports: ReportInput[], timeoutMs: number): Promise<StepResult> {
  const boardBuffer = new SharedArrayBuffer(16);
  const slotsBuffer = new SharedArrayBuffer(16);
  const lockBuffer = new SharedArrayBuffer(8);
  const board = new Int32Array(boardBuffer);
  const slots = new Int32Array(slotsBuffer);
  const notes: ThreadNote[] = [];
  let finished = 0;

  const workers = reports.map(function (report, index) {
    const id = index + 1;
    const worker = new Worker(workerPath, {
      workerData: {
        id,
        how: report.how,
        job,
        boardBuffer,
        slotsBuffer,
        lockBuffer,
      },
    });

    worker.on("message", function (msg: ThreadNote) {
      notes.push(msg);
      if (msg.message === "finished") finished += 1;
    });

    worker.on("error", function (err: Error) {
      notes.push({ id, message: "error: " + err.message });
    });

    return worker;
  });

  const goTimer = setTimeout(function () {
    Atomics.store(board, 2, 1);
    Atomics.notify(board, 2);
  }, 100);

  return new Promise(function (resolve) {
    let settled = false;

    function finish() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(goTimer);
      resolve({
        expected: reports.length,
        actual: Atomics.load(board, 0),
        finished,
        saved: savedReports(slots, reports),
        notes: notes.slice(),
      });
    }

    const timer = setTimeout(function () {
      for (const worker of workers) worker.terminate();
      finish();
    }, timeoutMs);

    let exited = 0;
    for (const worker of workers) {
      worker.on("exit", function () {
        exited += 1;
        if (exited === workers.length) finish();
      });
    }
  });
}

export async function runAll(reports: ReportInput[]): Promise<DemoReport> {
  const raceBroken = await runJob("race-broken", reports, 2000);
  const raceFixed = await runJob("race-fixed", reports, 2000);
  const deadlockBroken = await runJob("deadlock-broken", reports, 1200);
  const deadlockFixed = await runJob("deadlock-fixed", reports, 2000);

  return {
    threads: reports.length,
    raceBroken,
    raceFixed,
    deadlockBroken,
    deadlockFixed,
  };
}

if (process.env.RUN_THREADS === "1") {
  runAll([
    { title: "Slippery walkway", place: "D'Angelo Center", how: "button" },
    { title: "Bicycle reported missing", place: "St. Augustine Hall", how: "map" },
    { title: "Path light not working", place: "St. Albert Hall", how: "button" },
  ]).then(function (report) {
    console.log(JSON.stringify(report, null, 2));

    const raceShowsLoss =
      report.raceBroken.actual < 3 && report.raceBroken.saved.length < 3 && report.raceBroken.finished === 3;
    const raceIsFixed = report.raceFixed.actual === 3 && report.raceFixed.saved.length === 3;
    const stuck = report.deadlockBroken.finished === 0 && report.deadlockBroken.actual === 0;
    const unstuck = report.deadlockFixed.finished === 3 && report.deadlockFixed.actual === 3 && report.deadlockFixed.saved.length === 3;

    if (!raceShowsLoss || !raceIsFixed || !stuck || !unstuck) {
      console.error("Demo did not show both bugs and both fixes.");
      process.exit(1);
    }
  });
}
