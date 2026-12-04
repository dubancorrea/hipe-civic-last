"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { CivicEvent, formatEventDate } from "@/lib/civic-events";

const CAMPAIGNS = ["Tuition Justice", "Good Cause Eviction", "Climate CUNY", "Mental Health Funding"];

// Saves a pledge; resolves to false on any failure (network error or non-2xx).
async function postPledge(body: object): Promise<boolean> {
  try {
    const res = await fetch("/api/civic/pledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default function CivicEngagementClient({ events }: { events: CivicEvent[] }) {
  const { status } = useSession();
  const [pledges, setPledges] = useState<any[]>([]);
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [campaign, setCampaign] = useState(CAMPAIGNS[0]);
  const [msg, setMsg] = useState("");
  const [savingVote, setSavingVote] = useState(false);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [voteFailed, setVoteFailed] = useState(false);
  const [failedCampaign, setFailedCampaign] = useState<string | null>(null);

  async function refresh() {
    if (status !== "authenticated") return;
    try {
      const [p, r] = await Promise.all([
        fetch("/api/civic/pledge").then((r) => r.json()),
        fetch("/api/civic/rsvp").then((r) => r.json()),
      ]);
      setPledges(p.pledges || []);
      setRsvps(r.rsvps || []);
    } catch {
      // Keep whatever we already have; the stats just won't update.
    }
  }
  useEffect(() => {
    refresh();
  }, [status]);

  async function pledgeVote() {
    setMsg("");
    setVoteFailed(false);
    setSavingVote(true);
    const ok = await postPledge({ type: "vote", note: "I pledge to vote in the next election." });
    setSavingVote(false);
    if (ok) { setMsg("✓ Vote pledge saved!"); refresh(); }
    else setVoteFailed(true);
  }

  async function pledgeCampaign(name: string) {
    setMsg("");
    setFailedCampaign(null);
    setSavingCampaign(true);
    const ok = await postPledge({ type: "campaign", campaign: name });
    setSavingCampaign(false);
    if (ok) { setMsg(`✓ Joined ${name}!`); refresh(); }
    else setFailedCampaign(name);
  }

  async function rsvp(evt: CivicEvent) {
    setMsg("");
    try {
      const res = await fetch("/api/civic/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: evt.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setMsg(`✓ RSVP'd to ${evt.title}!`); refresh(); }
      else setMsg(data.error || "Couldn't save your RSVP. Please try again.");
    } catch {
      setMsg("Couldn't save your RSVP. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-[min(10vw,6rem)] font-black italic text-[#0055FF] tracking-tighter leading-[0.9] break-words">
        CIVIC ENGAGEMENT
      </h1>
      <p className="mt-4 text-neutral-600 max-w-2xl">
        Pledge to vote, join a campaign, RSVP to civic events. Everything persists to your profile.
      </p>
      {msg && <p role="status" className="mt-4 text-sm font-bold text-[#0055FF]">{msg}</p>}

      {status !== "authenticated" && (
        <Link
          href="/login-registration"
          className="inline-block mt-6 bg-[#0055FF] text-white px-6 py-3 rounded-full font-extrabold border-4 border-black brutal-shadow-sm"
        >
          LOG IN TO PARTICIPATE
        </Link>
      )}

      <div className="mt-10 grid md:grid-cols-2 gap-6">
        {/* Vote pledge */}
        <div className="bg-[#0055FF] text-white border-4 border-black rounded-[32px] p-8 brutal-shadow">
          <h2 className="text-4xl font-black italic">PLEDGE TO VOTE</h2>
          <p className="mt-2 text-white/90">Add your name to the CUNY voter pledge wall.</p>
          <button
            disabled={status !== "authenticated" || savingVote}
            onClick={pledgeVote}
            className="mt-6 bg-white text-black px-6 py-3 rounded-full font-extrabold border-4 border-black hover:bg-black hover:text-white transition-colors disabled:opacity-50"
          >
            {savingVote ? "SAVING…" : "I PLEDGE TO VOTE"}
          </button>
          {voteFailed && (
            <ErrorBox message="Your vote pledge couldn't be saved." onRetry={pledgeVote} busy={savingVote} />
          )}
        </div>

        {/* Campaign pledge */}
        <div className="bg-white border-4 border-black rounded-[32px] p-8 brutal-shadow">
          <h2 className="text-4xl font-black italic">JOIN A CAMPAIGN</h2>
          <select
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            className="mt-4 w-full border-4 border-black rounded-xl px-3 py-2 font-bold"
          >
            {CAMPAIGNS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button
            disabled={status !== "authenticated" || savingCampaign}
            onClick={() => pledgeCampaign(campaign)}
            className="mt-4 bg-black text-white px-6 py-3 rounded-full font-extrabold border-4 border-black hover:bg-[#0055FF] transition-colors disabled:opacity-50"
          >
            {savingCampaign ? "SAVING…" : "COUNT ME IN"}
          </button>
          {failedCampaign && (
            <ErrorBox
              message={`Couldn't join ${failedCampaign}.`}
              onRetry={() => pledgeCampaign(failedCampaign)}
              busy={savingCampaign}
            />
          )}
        </div>
      </div>

      {/* Events */}
      <h2 className="mt-16 text-4xl font-black italic">UPCOMING EVENTS</h2>
      {events.length === 0 ? (
        <p className="mt-6 text-neutral-500 font-bold">No upcoming events right now. Check back soon.</p>
      ) : (
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          {events.map((e) => {
            const already = rsvps.some((r) => r.eventId === e.id);
            return (
              <div key={e.id} className="bg-white border-4 border-black rounded-2xl p-6 brutal-shadow-sm flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-black italic text-xl leading-tight">{e.title}</p>
                  <p className="text-sm text-neutral-500 font-bold">
                    {formatEventDate(e.date)}{e.time ? ` · ${e.time}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-neutral-700">{e.details}</p>
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs font-extrabold text-[#0055FF] hover:underline"
                  >
                    EVENT DETAILS ↗
                  </a>
                </div>
                <button
                  disabled={status !== "authenticated" || already}
                  onClick={() => rsvp(e)}
                  className={`shrink-0 px-4 py-2 rounded-full font-extrabold text-sm border-4 border-black transition-colors disabled:opacity-50 ${
                    already ? "bg-black text-white" : "bg-[#0055FF] text-white hover:bg-black"
                  }`}
                >
                  {already ? "RSVP'D" : "RSVP"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats */}
      {status === "authenticated" && (
        <div className="mt-16 grid md:grid-cols-3 gap-4">
          <Stat label="VOTE PLEDGES" value={pledges.filter((p) => p.type === "vote").length} />
          <Stat label="CAMPAIGNS JOINED" value={pledges.filter((p) => p.type === "campaign").length} />
          <Stat label="EVENT RSVPS" value={rsvps.length} />
        </div>
      )}
    </div>
  );
}

function ErrorBox({ message, onRetry, busy }: { message: string; onRetry: () => void; busy: boolean }) {
  return (
    <div role="alert" className="mt-4 bg-white text-black border-4 border-black rounded-xl p-3 flex items-center justify-between gap-3 flex-wrap">
      <p className="font-bold text-sm text-red-600">{message}</p>
      <button
        onClick={onRetry}
        disabled={busy}
        className="bg-black text-white px-4 py-1 rounded-full font-extrabold text-xs border-2 border-black hover:bg-[#0055FF] disabled:opacity-50"
      >
        TRY AGAIN
      </button>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-black text-white border-4 border-black rounded-2xl p-6">
      <p className="text-xs font-extrabold tracking-widest text-white/60">{label}</p>
      <p className="text-5xl font-black italic mt-2">{value}</p>
    </div>
  );
}
