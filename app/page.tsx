import { SiteNav } from "@/components/SiteNav";
import { Envelope } from "@/components/Envelope";
import { Hero } from "@/components/Hero";
import { Scene } from "@/components/Scene";
import { FlameGlow, Motes } from "@/components/Ambience";
import { Celebrations } from "@/components/Celebrations";
import { Photos } from "@/components/Photos";
import { Rsvp } from "@/components/Rsvp";
import { Footer } from "@/components/Footer";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";

export default function Home() {
  const { bride, groom } = SITE;
  return (
    <>
      <a
        href="#events"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-kumkum focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to the celebrations
      </a>
      <Envelope />
      <SiteNav />
      <main>
        <Hero />

        {/* the couple and their parents, over the wedding procession */}
        <Scene id="couple" art="/art/procession.webp">
          <FlameGlow x={9} y={85} w={14} />
          <FlameGlow x={92} y={85} w={14} delay={-1.2} />
          <div className="page-text top-[19%]">
            <p className="t-serif-s">|| Shree Ganeshaya Namah ||</p>
            <p className="t-serif-m mt-[3cqw]">
              With the blessings of our families, we request the honour of your presence at the wedding celebration of
            </p>
            <h2 className="script t-script-l mt-[3cqw] leading-none">{bride.short}</h2>
            <p className="t-serif-s mt-[1cqw]">
              {bride.relation} {bride.parents}
            </p>
            <p className="t-serif-m my-[1.5cqw] italic text-zari-deep">with</p>
            <h2 className="script t-script-l leading-none">{groom.short}</h2>
            <p className="t-serif-s mt-[1cqw]">
              {groom.relation} {groom.parents}
            </p>
          </div>
        </Scene>

        {/* the Muhurtham, by the sacred fire */}
        <Scene id="muhurtham" art="/art/muhurtham.webp">
          <Motes count={8} />
          <FlameGlow x={47} y={85} w={22} />
          <FlameGlow x={24} y={76.5} w={12} delay={-0.8} />
          <FlameGlow x={75} y={76.5} w={12} delay={-1.6} />
          <div className="page-text top-[24%]">
            <p lang="te" className="telugu text-[6cqw] text-kumkum">
              {MUHURTHAM.teluguTitle}
            </p>
            <h2 className="script t-script-xl leading-none">Muhurtham</h2>
            <span aria-hidden className="t-rule" />
            <p className="t-caps text-zari-deep">{MUHURTHAM.displayDate}</p>
            <p className="t-serif-l mt-[3cqw]">
              Events begin at <strong className="font-semibold">{MUHURTHAM.displayTime}</strong>
            </p>
            <p className="t-serif-l text-kumkum">{MUHURTHAM.highlight}</p>
            <span aria-hidden className="t-rule" />
            <p className="t-serif-m">{MUHURTHAM.venueName}</p>
            <p className="t-serif-s">{MUHURTHAM.city}</p>
          </div>
        </Scene>

        <Celebrations />
        <Photos />

        {/* invited by both families */}
        <Scene id="invited" art="/art/invited.webp">
          <FlameGlow x={7} y={71} w={13} />
          <FlameGlow x={93} y={71} w={13} delay={-1.1} />
          <div className="page-text top-[26%]">
            <h2 className="script t-script-l leading-none">Invited by</h2>
            <span aria-hidden className="t-rule" />
            <p className="t-serif-l">
              Ramagiri Ramakrishna &amp; AnuRadha
              <span className="block t-serif-s">and family</span>
            </p>
            <p className="t-serif-m my-[2cqw] italic text-zari-deep">&amp;</p>
            <p className="t-serif-l">
              Pottabathini Aravind &amp; Srilatha
              <span className="block t-serif-s">and family</span>
            </p>
            <span aria-hidden className="t-rule" />
            <p className="t-serif-m italic">Your presence is our blessing</p>
            <p className="t-caps mt-[3cqw] text-zari-deep">{SITE.hashtag}</p>
          </div>
        </Scene>

        <Rsvp />
      </main>
      <Footer />
    </>
  );
}
