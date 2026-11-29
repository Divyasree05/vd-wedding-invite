import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getDb } from "@/db/client";
import { listRsvps } from "@/lib/rsvp/repository";
import { computeTotals } from "@/lib/rsvp/totals";
import { GUESTS_COOKIE, isValidGuestsCookie } from "@/lib/rsvp/adminAuth";
import { SITE } from "@/config/site";
import { GuestList, type GuestRow } from "./GuestList";

export const metadata: Metadata = {
  title: `Guest list · ${SITE.hashtag}`,
  robots: { index: false, follow: false },
};

export default async function GuestsPage({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  const jar = await cookies();
  const authed = isValidGuestsCookie(jar.get(GUESTS_COOKIE)?.value);
  const { wrong } = await searchParams;

  if (!authed) {
    return (
      <main className="gl-page">
        <div className="gl-lock">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/darbar/ganesha.webp" alt="" aria-hidden className="gl-lock-mark" />
          <p className="gl-kicker">{SITE.hashtag} · for the family</p>
          <h1 className="gl-title">Guest list</h1>
          <p className="gl-sub">Enter the password from your RSVP emails.</p>
          <form method="post" action="/api/guests/login" className="gl-login">
            <label htmlFor="gl-pass" className="sr-only">
              Password
            </label>
            <input id="gl-pass" name="password" type="password" autoComplete="current-password" required placeholder="Password" className="gl-input" />
            <button type="submit" className="gl-btn">
              Open
            </button>
          </form>
          {wrong ? (
            <p role="alert" className="gl-wrong">
              That password didn&rsquo;t match. Please check the RSVP email and try again.
            </p>
          ) : null}
        </div>
      </main>
    );
  }

  let rows: Awaited<ReturnType<typeof listRsvps>> = [];
  let error = false;
  try {
    rows = await listRsvps(await getDb());
  } catch (err) {
    console.error("guest list: database unavailable", err);
    error = true;
  }
  const totals = computeTotals(rows);
  const list: GuestRow[] = rows
    .slice()
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .map((r) => ({
      id: r.id,
      fullName: r.fullName,
      email: r.email,
      phone: r.phone,
      side: r.side,
      message: r.message,
      updatedAt: r.updatedAt.toISOString(),
      muhurthamStatus: r.muhurthamStatus,
      muhurthamCount: r.muhurthamCount,
      receptionStatus: r.receptionStatus,
      receptionCount: r.receptionCount,
      vegCount: r.vegCount,
      nonvegCount: r.nonvegCount,
    }));

  return (
    <main className="gl-page">
      <header className="gl-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/darbar/top-design.webp" alt="" aria-hidden className="gl-ornament" />
        <p className="gl-kicker">{SITE.hashtag} · for the family</p>
        <h1 className="gl-title">Guest list</h1>
        <p className="gl-sub">
          {SITE.bride.short} &amp; {SITE.groom.short} · replies close {SITE.rsvpBy.display}
        </p>
      </header>

      {error ? (
        <p role="alert" className="gl-wrong">
          The guest list couldn&rsquo;t be loaded just now (the database didn&rsquo;t answer). Please try again in a minute.
        </p>
      ) : null}

      <section aria-label="Totals" className="gl-totals">
        {totals.events.map((t) => (
          <div key={t.slug} className="gl-stat gl-stat-big">
            <span className="gl-num">{t.coming}</span>
            <span className="gl-label">{t.title}</span>
            <span className="gl-subnum">
              coming{t.maybe ? ` · ${t.maybe} maybe` : ""} · {t.noReplies} can&rsquo;t
            </span>
          </div>
        ))}
        <div className="gl-stat">
          <span className="gl-num">{totals.veg}</span>
          <span className="gl-label">
            <i className="gl-food gl-veg" aria-hidden /> Veg plates
          </span>
        </div>
        <div className="gl-stat">
          <span className="gl-num">{totals.nonveg}</span>
          <span className="gl-label">
            <i className="gl-food gl-nonveg" aria-hidden /> Non-veg plates
          </span>
        </div>
        <div className="gl-stat">
          <span className="gl-num">{totals.bride}</span>
          <span className="gl-label">Bride&rsquo;s side</span>
          <span className="gl-subnum">families</span>
        </div>
        <div className="gl-stat">
          <span className="gl-num">{totals.groom}</span>
          <span className="gl-label">Groom&rsquo;s side</span>
          <span className="gl-subnum">families</span>
        </div>
      </section>

      <GuestList rows={list} />

      <footer className="gl-foot">
        <a href="/api/rsvps.csv" className="gl-btn">
          Download spreadsheet
        </a>
        <form method="post" action="/api/guests/logout">
          <button type="submit" className="gl-btn gl-btn-ghost">
            Sign out
          </button>
        </form>
      </footer>
    </main>
  );
}
