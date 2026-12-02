export type ThreadNote = {
  id: number;
  message: string;
};

export type StepResult = {
  expected: number;
  actual: number;
  finished: number;
  saved: string[];
  notes: ThreadNote[];
};

export type DemoReport = {
  threads: number;
  raceBroken: StepResult;
  raceFixed: StepResult;
  deadlockBroken: StepResult;
  deadlockFixed: StepResult;
};

export type ReportForm = {
  title: string;
  place: string;
  how: "button" | "map";
};

export type CodeShot = {
  file: string;
  startLine: number;
  code: string;
};

export type Snippets = {
  helpers: CodeShot;
  raceBroken: CodeShot;
  raceFixed: CodeShot;
  deadlockBroken: CodeShot;
  deadlockFixed: CodeShot;
};
