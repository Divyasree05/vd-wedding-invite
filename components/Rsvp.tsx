import { SectionHead } from "./SectionHead";
import { RsvpForm } from "./RsvpForm";

export function Rsvp() {
  return (
    <section aria-labelledby="rsvp-title" id="rsvp" className="border-y border-line bg-ground">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead id="rsvp-title" kicker="Kindly reply" title="Will you join us?" />
          <p className="mt-6 max-w-[40ch] text-17 text-ink-soft">
            One reply for your whole family. Tell us which celebrations you can make and how many of
            you are coming.
          </p>
        </div>
        <div className="lg:col-span-8">
          <RsvpForm />
        </div>
      </div>
    </section>
  );
}
