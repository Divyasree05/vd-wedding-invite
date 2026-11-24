import { Muggu } from "./Muggu";
import { Rise } from "./Rise";

/** Section heading with its own small muggu that draws once in view. Left-aligned by default. */
export function SectionHead({
  id,
  kicker,
  title,
  telugu,
  align = "left",
  tone = "ground",
}: {
  id: string;
  kicker: string;
  title: string;
  telugu?: string;
  align?: "left" | "right";
  tone?: "ground" | "terracotta";
}) {
  const onDark = tone === "terracotta";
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
        lineColor={onDark ? "var(--color-rice)" : "var(--color-terracotta)"}
        dotColor="var(--color-turmeric)"
        className="shrink-0"
      />
      <Rise>
        <p className={`kicker ${onDark ? "text-rice" : "text-terracotta"}`}>
          {kicker}
          {telugu ? (
            <span lang="te" className="telugu ml-2 text-17 normal-case tracking-normal">
              {telugu}
            </span>
          ) : null}
        </p>
        <h2 id={id} className={`display mt-1 text-40 sm:text-54 ${onDark ? "text-rice" : "text-ink"}`}>
          {title}
        </h2>
      </Rise>
    </div>
  );
}
