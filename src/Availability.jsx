import { Calendar, CopyHours, Slot } from "./ScheduleTools";
import React, { useState } from "react";
import { ArrowLeft, Globe, Plus, X, Info, Check } from "lucide-react";
const days = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(
  " ",
);
const rules = ["Break between calls", "Notice before a booking", "Book up to"];
const options = [
  ["0 min", "15 min", "30 min", "60 min"],
  ["2 hours", "12 hours", "24 hours", "48 hours"],
  ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"],
];
export const initial = {
  zone: "Asia/Kolkata (IST)",
  rules: ["15 min", "24 hours", "30 days ahead"],
  hours: [
    [
      ["10:00", "13:00"],
      ["15:00", "18:00"],
    ],
    [
      ["10:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [["10:00", "18:00"]],
    [
      ["11:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [["10:00", "16:00"]],
    [["11:00", "14:00"]],
    [],
  ],
  off: [["2026-10-15", "2026-10-18", "Travelling"]],
  price: [800, 1500],
  barter: true,
};
function time(t) {
  let [h, m] = t.split(":");
  return (h % 12 || 12) + ":" + m + (h >= 12 ? " PM" : " AM");
}
export default function Availability({
  settings,
  back,
  save,
  notify,
  username,
}) {
  const [draft, update] = useState(() => structuredClone(settings)),
    [modal, open] = useState(null),
    [error, warn] = useState("");
  const { hours, off } = draft;
  const [pricing, switchTab] = useState(false),
    [saving, busy] = useState(false);
  const dirty = JSON.stringify(settings) !== JSON.stringify(draft);
  function leave(target) {
    if (saving) return;
    if (dirty) return open({ mode: "leave", target });
    target === "tab" ? switchTab(!pricing) : back(target);
  }
  function commit(target) {
    if (!draft.price.every((p) => p > 0))
      return notify("Enter positive prices");
    busy(true);
    open(null);
    setTimeout(() => {
      busy(false);
      if (save(structuredClone(draft), target) && target === "tab")
        switchTab(!pricing);
    }, 450);
  }
  React.useEffect(() => {
    function exit(e) {
      leave(e.detail);
    }
    function esc(e) {
      if (e.key === "Escape") open(null);
    }
    window.addEventListener("leaveSchedule", exit);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("leaveSchedule", exit);
      window.removeEventListener("keydown", esc);
    };
  });
  const close = () => open(null);
  function refresh() {
    update({ ...draft });
  }
  function edit(mode, i, j) {
    warn("");
    open({ mode, i, j });
  }
  function submit(e) {
    e.preventDefault();
    const { mode, i, j } = modal;
    let { start, end, note } = Object.fromEntries(new FormData(e.target));
    if (mode === "Copy hours") {
      for (let k of new FormData(e.target).getAll("day"))
        hours[k] = structuredClone(hours[i]);
    } else if (mode === "Add unavailable days") {
      if (end < start)
        return warn("Choose an end date on or after the start date.");
      off.push([start, end, note || "Unavailable"]);
    } else {
      if (
        start >= end ||
        hours[i].some(([a, b], k) => k !== j && start < b && end > a)
      )
        return warn("Choose a later end time and avoid overlapping hours.");
      hours[i][j ?? hours[i].length] = [start, end];
      hours[i].sort();
    }
    refresh();
    open(null);
  }
  const link =
    location.origin +
    location.pathname +
    "#booking/" +
    encodeURIComponent(username);
  return (
    <>
      <button className="plain" onClick={() => leave("back")}>
        <ArrowLeft /> Bookings
      </button>
      <header>
        <div>
          <h1>{pricing ? "Pricing" : "Availability"}</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="row">
          <Globe />
          <select
            aria-label="Time zone"
            value={draft.zone}
            onChange={(e) => update({ ...draft, zone: e.target.value })}
          >
            {[
              "Asia/Kolkata (IST)",
              "Europe/London",
              "America/New_York",
              "UTC",
            ].map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
          <button
            disabled={saving || (!dirty && settings !== initial)}
            onClick={() => commit("back")}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </header>
      <div className="switcher">
        <button
          className={pricing ? "plain" : ""}
          onClick={() => pricing && leave("tab")}
        >
          Availability
        </button>
        <button
          className={!pricing ? "plain" : ""}
          onClick={() => !pricing && leave("tab")}
        >
          Pricing
        </button>
      </div>
      {pricing ? (
        <section>
          <h3>Call prices</h3>
          {draft.price.map((p, i) => (
            <label className="row" key={i}>
              {i ? 30 : 15} min · ₹
              <input
                type="number"
                min="1"
                value={p}
                onChange={(e) => {
                  draft.price[i] = Number(e.target.value);
                  refresh();
                }}
              />
            </label>
          ))}
        </section>
      ) : (
        <div className="columns">
          <div>
            <section>
              <h3>Weekly hours</h3>
              <p>
                Set when you’re free. Fans and brands book from these hours —
                you approve every request. Brand calls follow your AI agent’s
                hours while it’s on.
              </p>
              {days.map((day, i) => (
                <div className="day" key={day}>
                  <label>
                    <input
                      type="checkbox"
                      checked={!!hours[i].length}
                      onChange={(e) => {
                        close();
                        hours[i] = e.target.checked ? [["10:00", "18:00"]] : [];
                        refresh();
                      }}
                    />
                    {day}
                  </label>
                  {hours[i].length ? (
                    <>
                      {hours[i].map(([a, b], j) =>
                        modal?.i === i && modal.j === j ? null : (
                          <button
                            className="light"
                            key={j}
                            onClick={() => edit("Edit hours", i, j)}
                          >
                            {time(a)} – {time(b)}
                          </button>
                        ),
                      )}
                      {modal?.i === i && modal.mode !== "Copy hours" ? (
                        <Slot
                          key={modal.j ?? "new"}
                          remove={() => {
                            hours[i].splice(modal.j, 1);
                            refresh();
                            close();
                          }}
                          {...{ submit, time, close, error }}
                          j={modal.j}
                          slots={hours[i]}
                        />
                      ) : (
                        <button
                          className="light"
                          aria-label={"Add hours " + day}
                          onClick={() => edit("Add hours", i)}
                        >
                          <Plus />
                        </button>
                      )}
                    </>
                  ) : (
                    <span>Unavailable</span>
                  )}
                  <button
                    className="plain"
                    onClick={() => edit("Copy hours", i)}
                  >
                    Copy
                  </button>
                  {modal?.i === i && modal.mode === "Copy hours" && (
                    <CopyHours {...{ i, days, hours, time, close, submit }} />
                  )}
                </div>
              ))}
              <div className="notice">
                <Info />
                Changes to your hours only apply to new bookings — calls already
                booked won’t change. Every request needs your approval, and
                unanswered requests expire after 48h or 2h before the call.
              </div>
            </section>
          </div>
          <div>
            <section>
              <h3>Unavailable days</h3>
              <p>
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>
              {off.map(([a, b, n], i) => (
                <div className="row notice" key={i}>
                  <small>
                    {new Date(a + "T12:00:00")
                      .toLocaleDateString("en-US", { month: "short" })
                      .toUpperCase()}
                    <br />
                    <b>
                      {Number(a.slice(-2))}
                      {a !== b ? "–" + Number(b.slice(-2)) : ""}
                    </b>
                  </small>
                  <div>
                    <b>{n}</b>
                    <br />
                    Unavailable all day
                  </div>
                  <button
                    className="plain"
                    aria-label="Remove dates"
                    onClick={() => {
                      off.splice(i, 1);
                      refresh();
                    }}
                  >
                    <X />
                  </button>
                </div>
              ))}
              <button
                className="light full"
                onClick={() => edit("Add unavailable days")}
              >
                Add unavailable days
              </button>
            </section>
            <section>
              <h3>Booking rules</h3>
              <p>Recommended settings — most creators keep these.</p>
              {rules.map((r, i) => (
                <label key={r} className="row">
                  {r}
                  <select
                    value={draft.rules[i]}
                    onChange={(e) => {
                      draft.rules[i] = e.target.value;
                      refresh();
                    }}
                  >
                    {options[i].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="plain"
                onClick={() => update({ ...draft, rules: [...initial.rules] })}
              >
                Reset to recommended
              </button>
            </section>
            <section>
              <h3>Barter collaborations</h3>
              <p>
                Whether brands can offer you a product instead of a paid call.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={draft.barter}
                  onChange={() => update({ ...draft, barter: !draft.barter })}
                />
                Available to you — under 10,000
              </label>
            </section>
          </div>
        </div>
      )}
      <div className="floating row">
        <Globe />
        <div>
          Your booking page
          <br />
          <b>creator.link/{username}</b>
        </div>
        <button
          className="light"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              notify("Booking link copied");
            } catch {
              notify(link);
            }
          }}
        >
          Copy
        </button>
        <button onClick={() => window.open(link, "_blank")}>↗ Open</button>
      </div>
      {modal?.mode === "Add unavailable days" && (
        <Calendar {...{ submit, close, off }} />
      )}
      {modal?.mode === "leave" && (
        <div className="overlay">
          <section role="dialog" className="panel leave">
            <h2>Save changes to {pricing ? "pricing" : "availability"}?</h2>
            <p>
              You changed your {pricing ? "pricing" : "weekly hours"}.{" "}
              {modal.target !== "tab"
                ? "If you leave now, these changes won’t be saved."
                : "Save them before you switch to " +
                  (pricing ? "Availability" : "Pricing") +
                  ", or they’ll be lost."}
            </p>
            <div className="row">
              <button
                className="light"
                onClick={() => {
                  update(structuredClone(settings));
                  close();
                  modal.target === "tab"
                    ? switchTab(!pricing)
                    : back(modal.target);
                }}
              >
                Discard
              </button>
              <button onClick={() => commit(modal.target)}>
                {modal.target !== "tab"
                  ? "Save and leave"
                  : pricing
                    ? "Save pricing"
                    : "Save availability"}
              </button>
            </div>
            <button className="plain" onClick={close}>
              {modal.target !== "tab"
                ? "Keep editing"
                : pricing
                  ? "Stay on Pricing"
                  : "Stay on Availability"}
            </button>
          </section>
        </div>
      )}
    </>
  );
}
