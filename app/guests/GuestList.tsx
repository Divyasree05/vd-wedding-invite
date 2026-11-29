"use client";

import { useMemo, useState } from "react";
import { EVENTS } from "@/config/events";

export interface GuestRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  side: "bride" | "groom" | null;
  message: string | null;
  updatedAt: string;
  muhurthamStatus: "yes" | "no" | "maybe" | null;
  muhurthamCount: number;
  receptionStatus: "yes" | "no" | "maybe" | null;
  receptionCount: number;
  vegCount: number;
  nonvegCount: number;
}

type Filter = "all" | "bride" | "groom" | "coming" | "not";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "coming", label: "Coming" },
  { id: "not", label: "Can’t make it" },
  { id: "bride", label: "Bride’s side" },
  { id: "groom", label: "Groom’s side" },
];

const statusOf = (r: GuestRow, slug: string) => r[`${slug}Status` as keyof GuestRow] as GuestRow["muhurthamStatus"];
const countOf = (r: GuestRow, slug: string) => Number(r[`${slug}Count` as keyof GuestRow]) || 0;
const isComing = (r: GuestRow) => EVENTS.some((e) => ["yes", "maybe"].includes(statusOf(r, e.slug) ?? ""));

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Search + quick filters over every reply, one card per family (reads well on a phone). */
export function GuestList({ rows }: { rows: GuestRow[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "bride" && r.side !== "bride") return false;
      if (filter === "groom" && r.side !== "groom") return false;
      if (filter === "coming" && !isComing(r)) return false;
      if (filter === "not" && isComing(r)) return false;
      if (!needle) return true;
      return [r.fullName, r.email, r.phone ?? "", r.message ?? ""].some((s) => s.toLowerCase().includes(needle));
    });
  }, [rows, q, filter]);

  return (
    <section aria-label="Replies" className="gl-list">
      <div className="gl-tools">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, email or phone"
          aria-label="Search replies"
          className="gl-input"
        />
        <div className="gl-filters" role="group" aria-label="Filter replies">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="gl-chip">
              {f.label}
            </button>
          ))}
        </div>
        <p className="gl-count">
          {shown.length} of {rows.length} {rows.length === 1 ? "reply" : "replies"}
        </p>
      </div>

      {rows.length === 0 ? <p className="gl-empty">No replies yet. They&rsquo;ll appear here the moment someone RSVPs.</p> : null}

      <ul className="gl-cards">
        {shown.map((r) => (
          <li key={r.id} className="gl-card">
            <div className="gl-card-top">
              <span className="gl-name">{r.fullName}</span>
              {r.side ? <span className={`gl-side gl-side-${r.side}`}>{r.side === "bride" ? "Bride’s side" : "Groom’s side"}</span> : null}
            </div>
            <p className="gl-contact">
              <a href={`mailto:${r.email}`}>{r.email}</a>
              {r.phone ? (
                <>
                  {" · "}
                  <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a>
                </>
              ) : null}
            </p>
            <dl className="gl-events">
              {EVENTS.map((e) => {
                const s = statusOf(r, e.slug);
                const n = countOf(r, e.slug);
                return (
                  <div key={e.slug} className="gl-ev">
                    <dt>{e.title}</dt>
                    <dd className={`gl-st gl-st-${s ?? "none"}`}>
                      {s === "yes" ? `Yes · ${n}` : s === "maybe" ? `Maybe · ${n}` : s === "no" ? "Can’t make it" : "—"}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {r.vegCount || r.nonvegCount ? (
              <p className="gl-plates">
                {r.vegCount ? (
                  <span>
                    <i className="gl-food gl-veg" aria-hidden /> {r.vegCount} veg
                  </span>
                ) : null}
                {r.nonvegCount ? (
                  <span>
                    <i className="gl-food gl-nonveg" aria-hidden /> {r.nonvegCount} non-veg
                  </span>
                ) : null}
              </p>
            ) : null}
            {r.message ? <blockquote className="gl-msg">&ldquo;{r.message}&rdquo;</blockquote> : null}
            <p className="gl-when">Replied {when(r.updatedAt)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
