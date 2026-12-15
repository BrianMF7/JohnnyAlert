/*
 * Joshua
 *
 * This is what one student does when they send a report in the demo.
 * I wrote the cases where reports overwrite each other or get stuck waiting
 * on each other, and the fixes for both.
 */

// Three students submit a report at the same time.
// They share the list of reports and the number of reports.

import { parentPort, workerData } from "node:worker_threads";

type Job = "race-broken" | "race-fixed" | "deadlock-broken" | "deadlock-fixed";

type WorkerInfo = {
  id: number;
  how: "button" | "map";
  job: Job;
  boardBuffer: SharedArrayBuffer;
  slotsBuffer: SharedArrayBuffer;
  lockBuffer: SharedArrayBuffer;
};

if (!parentPort) {
  throw new Error("Start this file from lib/concurrency/run-demo.ts");
}

const info = workerData as WorkerInfo;
const board = new Int32Array(info.boardBuffer);
const slots = new Int32Array(info.slotsBuffer);
const locks = new Int32Array(info.lockBuffer);

// board[0] is how many reports are on the list.
// board[1] stays 0 and is only used to pause.
// board[2] stays 0 until all 3 students are ready.
const COUNT = 0;
const SLEEP = 1;
const GO = 2;

// locks[0] is the list. locks[1] is the number.
const LIST = 0;
const NUMBER = 1;

function say(message: string) {
  parentPort?.postMessage({ id: info.id, message });
}

// snippet: helpers
function nap(ms: number) {
  Atomics.wait(board, SLEEP, 0, ms);
}

function lock(index: number) {
  // 0 means free. 1 means a student is using it.
  while (Atomics.compareExchange(locks, index, 0, 1) !== 0) {
    Atomics.wait(locks, index, 1, 20);
  }
}

function unlock(index: number) {
  Atomics.store(locks, index, 0);
  Atomics.notify(locks, index, 1);
}

function waitForTheOthers() {
  while (Atomics.load(board, GO) === 0) {
    Atomics.wait(board, GO, 0, 20);
  }
}

function lockName(index: number) {
  if (index === LIST) return "the list";
  return "the number";
}
// endsnippet

// snippet: race-broken
function submitWithoutWaiting() {
  waitForTheOthers();

  // 1. Read how many reports are on the list.
  const spot = Atomics.load(board, COUNT);
  // 2. Pause. The other students read the same number.
  nap(40);
  // 3. Write my report in that spot, then set the number to spot + 1.
  //    All 3 saw 0, so all 3 write into the first spot. Two reports are erased.
  Atomics.store(slots, spot, info.id);
  Atomics.store(board, COUNT, spot + 1);
}
// endsnippet

// snippet: race-fixed
function submitAfterThePersonAhead() {
  waitForTheOthers();

  // Wait until nobody else is writing the list.
  lock(LIST);
  const spot = Atomics.load(board, COUNT);
  nap(40);
  Atomics.store(slots, spot, info.id);
  Atomics.store(board, COUNT, spot + 1);
  unlock(LIST);
}
// endsnippet

// snippet: deadlock-broken
function submitInOppositeOrder() {
  waitForTheOthers();

  // Report button: list, then number.
  // Map: number, then list.
  const fromTheMap = info.how === "map";
  const first = fromTheMap ? NUMBER : LIST;
  const second = fromTheMap ? LIST : NUMBER;

  say(fromTheMap ? "tapped the map" : "tapped Report an issue");
  lock(first);
  say("is holding " + lockName(first));
  nap(80);

  // Each side waits for the thing the other side is holding.
  // No report gets saved.
  lock(second);
  const spot = Atomics.load(board, COUNT);
  Atomics.store(slots, spot, info.id);
  Atomics.store(board, COUNT, spot + 1);
  unlock(second);
  unlock(first);
}
// endsnippet

// snippet: deadlock-fixed
function submitInTheSameOrder() {
  waitForTheOthers();

  // Button and map both take the list first, then the number.
  const fromTheMap = info.how === "map";
  say(fromTheMap ? "tapped the map" : "tapped Report an issue");
  lock(LIST);
  say("is holding the list");
  nap(80);
  lock(NUMBER);
  const spot = Atomics.load(board, COUNT);
  Atomics.store(slots, spot, info.id);
  Atomics.store(board, COUNT, spot + 1);
  unlock(NUMBER);
  unlock(LIST);
}
// endsnippet

if (info.job === "race-broken") {
  submitWithoutWaiting();
} else if (info.job === "race-fixed") {
  submitAfterThePersonAhead();
} else if (info.job === "deadlock-broken") {
  submitInOppositeOrder();
} else if (info.job === "deadlock-fixed") {
  submitInTheSameOrder();
}

say("finished");
