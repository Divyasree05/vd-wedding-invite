import { SITE } from "@/config/site";
import { SectionHead } from "./SectionHead";
import { Rise } from "./Rise";

type Side = (typeof SITE)["groom"] | (typeof SITE)["bride"];

function Person({ p, role, align }: { p: Side; role: string; align: "left" | "right" }) {
  return (
    <div className={align === "right" ? "sm:text-right" : ""}>
      <p className="kicker text-rice/90">{role}</p>
      <Rise as="h3" className="display mt-2 text-40 sm:text-54">
        {p.short}
      </Rise>
      <p className="mt-2 text-23">{p.full}</p>
      <p className="mt-4 text-17 text-rice/90">
        {p.relation} {p.parents}
      </p>
    </div>
  );
}

/** "With the blessings of" — the two families, on the terracotta ground. */
export function Families() {
  return (
    <section aria-labelledby="families-title" id="families" className="bg-terracotta text-rice">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 sm:py-24">
        <SectionHead id="families-title" kicker="With the blessings of our families" title="Two families, one muggu" tone="terracotta" />

        <p className="mt-8 max-w-[66ch] text-23">
          The {SITE.groom.family} and {SITE.bride.family} families joyfully invite you and your family to
          celebrate the wedding of their children.
        </p>

        <div className="mt-12 grid gap-12 sm:grid-cols-12 sm:gap-8">
          <div className="sm:col-span-5">
            <Person p={SITE.groom} role="The groom" align="left" />
          </div>
          <div aria-hidden className="display hidden items-center justify-center text-72 italic text-turmeric sm:col-span-2 sm:flex">
            &amp;
          </div>
          <div className="sm:col-span-5 sm:mt-24">
            <Person p={SITE.bride} role="The bride" align="right" />
          </div>
        </div>
      </div>
    </section>
  );
}
