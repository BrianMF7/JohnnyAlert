import type { CodeShot } from "@/lib/concurrency/types";

export function CodeFigure(props: { shot: CodeShot }) {
  const lines = props.shot.code.split("\n");

  return (
    <figure className="overflow-hidden rounded-[14px] border border-[#d5ddd8] bg-[#1e1e1e] text-white">
      <figcaption className="flex items-center gap-[8px] border-b border-white/10 px-[14px] py-[8px] text-[12px] text-[#c5cec9]">
        <span className="h-[8px] w-[8px] rounded-full bg-[#c92338]" />
        {props.shot.file}
        <span className="text-[#8b9690]">lines {props.shot.startLine}–{props.shot.startLine + lines.length - 1}</span>
      </figcaption>
      <pre className="overflow-x-auto py-[12px] text-[12.5px] leading-[20px]">
        {lines.map(function (line, index) {
          const comment = line.trim().startsWith("//");
          return (
            <div key={index} className="flex">
              <span className="w-[44px] shrink-0 select-none pr-[12px] text-right text-[#6d7873]">
                {props.shot.startLine + index}
              </span>
              <code className={comment ? "text-[#8fbc8f]" : "text-[#e7eeea]"}>{line || " "}</code>
            </div>
          );
        })}
      </pre>
    </figure>
  );
}
