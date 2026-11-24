import { SITE } from "@/config/site";
import { Rise } from "./Rise";
import { Buttas, Kalasam } from "./journey/Art";

type Side = (typeof SITE)["groom"] | (typeof SITE)["bride"];

function Person({ p, role, align }: { p: Side; role: string; align: "left" | "right" }) {
  return (
    <div className={align === "right" ? "sm:text-right" : ""}>
      <p className="kicker text-kumkum">{role}</p>
      <Rise as="h3" className="display mt-2 text-40 text-ink sm:text-54">
        {p.short}
      </Rise>
      <p className="mt-2 text-23 text-ink">{p.full}</p>
      <p className="mt-4 text-17 text-ink-soft">
        {p.relation} {p.parents}
      </p>
    </div>
  );
}

/** The patrika: an ivory invitation card with a zari border, on the silk. */
export function Families() {
  return (
    <section aria-labelledby="families-title" id="families" className="relative overflow-hidden bg-kumkum-deep">
      <Buttas className="absolute inset-0" opacity={0.28} />
      <div className="relative mx-auto max-w-[1000px] px-4 py-16 sm:px-8 sm:py-24">
        <div className="on-paper zari-frame rounded-[var(--radius-card)] bg-ivory px-6 py-12 sm:px-16 sm:py-16">
          <div className="flex flex-col items-center text-center">
            <Kalasam className="h-16" />
            <p lang="te" className="telugu mt-4 text-23 text-kumkum">
              శ్రీరస్తు · శుభమస్తు · అవిఘ్నమస్తు
            </p>
            <p className="kicker mt-6 text-kumkum">With the blessings of our families</p>
            <h2 id="families-title" className="display mt-2 text-40 text-ink sm:text-54">
              Two families, one muggu
            </h2>
            <p className="mt-6 max-w-[52ch] text-17 text-ink-soft sm:text-23">
              The {SITE.groom.family} and {SITE.bride.family} families joyfully invite you and your family to
              celebrate the wedding of their children.
            </p>
          </div>

          <div className="mt-12 grid gap-12 border-t border-line pt-12 sm:grid-cols-12 sm:gap-8">
            <div className="sm:col-span-5">
              <Person p={SITE.groom} role="The groom" align="left" />
            </div>
            <div aria-hidden className="display hidden items-center justify-center text-72 italic text-zari-deep sm:col-span-2 sm:flex">
              &amp;
            </div>
            <div className="sm:col-span-5 sm:mt-16">
              <Person p={SITE.bride} role="The bride" align="right" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
