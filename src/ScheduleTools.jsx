import React, { useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  TriangleAlert,
} from "lucide-react";
const dateKey = (d) => d.toISOString().slice(0, 10);
const label = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
export function Calendar({ off, close, submit }) {
  const [month, turn] = useState(9),
    [range, set] = useState([]),
    [start, end = start] = range;
  const first = new Date(Date.UTC(2026, month, 1)),
    total = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
  const blocked = (d) => off.some(([a, b]) => d >= a && d <= b);
  const conflicts = [
    ["2026-10-21", "Ananya Rao", "6:00 PM"],
    ["2026-10-22", "Mamaearth", "2:00 PM"],
  ].filter(([d]) => d >= start && d <= end);
  const overlap = off.some(([a, b]) => start <= b && end >= a);
  return (
    <div className="overlay">
      <form className="panel calendar" onSubmit={submit}>
        <div className="row">
          <h2>Add unavailable days</h2>
          <button
            type="button"
            aria-label="Close"
            className="plain"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <p>
          Pick the days you’re not available. No one can book you on these days.
        </p>
        <section>
          <div className="row">
            <button
              type="button"
              aria-label="Previous month"
              className="plain"
              onClick={() => turn(month - 1)}
            >
              <ChevronLeft />
            </button>
            <b>
              {first.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </b>
            <button
              type="button"
              aria-label="Next month"
              className="plain"
              onClick={() => turn(month + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="grid">
            {"Mo Tu We Th Fr Sa Su".split(" ").map((d) => (
              <small key={d}>{d}</small>
            ))}
            {Array.from({ length: (first.getUTCDay() + 6) % 7 }, (_, i) => (
              <span key={"pad" + i} />
            ))}
            {Array.from({ length: total }, (_, i) => {
              const d = dateKey(new Date(Date.UTC(2026, month, i + 1)));
              return (
                <button
                  type="button"
                  key={d}
                  disabled={blocked(d) || d < "2026-10-12"}
                  className={
                    range.includes(d)
                      ? ""
                      : start < d && d < end
                        ? "middle"
                        : "plain"
                  }
                  onClick={() =>
                    set(range.length === 1 ? [start, d].sort() : [d])
                  }
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          {off.map(([a, b, n]) => (
            <small key={a}>
              {label(a)} – {label(b)} is already unavailable ({n})
            </small>
          ))}
        </section>
        {start && (
          <div className="notice">
            <CalendarDays />
            {label(start)} – {label(end)} ·{" "}
            {(Date.parse(end) - Date.parse(start)) / 86400000 + 1} days
            unavailable
          </div>
        )}
        <input type="hidden" name="start" value={start || ""} />
        <input type="hidden" name="end" value={end || ""} />
        <label>
          Note for yourself (optional)
          <input name="note" placeholder="Goa shoot" />
        </label>
        {overlap && <p role="alert">These dates include unavailable days.</p>}
        {!!conflicts.length && (
          <div className="clash">
            <TriangleAlert /> {conflicts.length} booked calls fall on these days
            {conflicts.map(([d, n, t]) => (
              <p key={d}>
                <b>{n}</b>　{label(d)} · {t} · Video
              </p>
            ))}
            These calls stay booked. If you can’t make one, cancel it from
            Upcoming — they’ll get your booking link to pick another time.
          </div>
        )}
        <div className="row">
          <button type="button" className="light" onClick={close}>
            Cancel
          </button>
          <button disabled={!start || overlap}>Add unavailable days</button>
        </div>
      </form>
    </div>
  );
}
export function CopyHours({ days, i, hours, submit, time, close }) {
  const [selected, set] = useState(days.map((d, k) => k < 5 && k !== i));
  const count = selected.filter(Boolean).length;
  return (
    <form className="copyBox" onSubmit={submit}>
      <b>Copy {days[i]}’s hours to</b>
      <p>
        {hours[i].map((s) => s.map(time).join(" – ")).join(", ") ||
          "Unavailable"}
      </p>
      {days.map(
        (d, k) =>
          k !== i && (
            <label key={d}>
              <input
                type="checkbox"
                name="day"
                value={k}
                checked={selected[k]}
                onChange={() => set(selected.map((v, j) => (j === k ? !v : v)))}
              />
              {d}
              {!hours[k].length && <small>Turns it on</small>}
            </label>
          ),
      )}
      <p>Replaces the hours on the days you pick.</p>
      <div className="row">
        <button type="button" className="light" onClick={close}>
          Cancel
        </button>
        <button disabled={!count}>
          Copy to {count} {count === 1 ? "day" : "days"}
        </button>
      </div>
    </form>
  );
}
const times = Array.from(
  { length: 48 },
  (_, i) =>
    String(Math.floor(i / 2)).padStart(2, "0") + ":" + (i % 2 ? "30" : "00"),
);
export function Slot({ slots, j, time, close, submit, error, remove }) {
  const [values, set] = useState(slots[j] || ["19:00", "21:00"]),
    [active, show] = useState(null);
  return (
    <form className="slot" onSubmit={submit}>
      {["start", "end"].map((name, k) => (
        <div key={name}>
          <input type="hidden" name={name} value={values[k]} />
          <button
            type="button"
            className="light"
            onClick={() => show(active === k ? null : k)}
          >
            {time(values[k])} ﹀
          </button>
          {active === k && (
            <div className="times">
              {times.map((t) => (
                <button
                  type="button"
                  key={t}
                  ref={(el) => {
                    if (el && t === values[k])
                      el.parentNode.scrollTop = el.offsetTop - 64;
                  }}
                  disabled={slots.some(
                    ([a, b], n) =>
                      n !== j && (k ? t > a && t <= b : t >= a && t < b),
                  )}
                  className={t === values[k] ? "chosen" : "plain"}
                  onClick={() => {
                    set(k ? [values[0], t] : [t, values[1]]);
                    show(null);
                  }}
                >
                  {time(t)} {t === values[k] ? "✓" : ""}
                </button>
              ))}
              <small>Times already in your hours are greyed out.</small>
            </div>
          )}
        </div>
      ))}
      <button aria-label="Apply hours">
        <Check />
      </button>
      <button
        aria-label="Cancel"
        type="button"
        className="plain"
        onClick={close}
      >
        <X />
      </button>
      {j != null && (
        <button type="button" className="plain" onClick={remove}>
          Remove
        </button>
      )}
      {error && <small role="alert">{error}</small>}
    </form>
  );
}
