import { Muggu } from "./Muggu";
import { Rise } from "./Rise";

/** Section heading with its own small muggu that draws once in view. */
export function SectionHead({
  id,
  kicker,
  title,
  align = "left",
  tone = "silk",
}: {
  id: string;
  kicker: string;
  title: string;
  align?: "left" | "right";
  /** silk = on the kumkum body; paper = on an ivory card */
  tone?: "silk" | "paper";
}) {
  const silk = tone === "silk";
  return (
    <div className={`flex items-end gap-4 ${align === "right" ? "flex-row-reverse text-right" : ""}`}>
      <Muggu
        cols={2}
        rows={3}
        size={56}
        diamond
        draw="inview"
        drawMs={1200}
        drawDelayMs={100}
        strokeWidth={3.2}
        lineColor={silk ? "var(--color-zari)" : "var(--color-kumkum)"}
        dotColor={silk ? "var(--color-ivory)" : "var(--color-turmeric)"}
        className="shrink-0"
      />
      <Rise>
        <p className={`kicker ${silk ? "text-zari-light" : "text-kumkum"}`}>{kicker}</p>
        <h2 id={id} className={`display mt-1 text-40 sm:text-54 ${silk ? "text-ivory" : "text-ink"}`}>
          {title}
        </h2>
      </Rise>
    </div>
  );
}
