import React, { useState } from "react";
import { CalendarDays, Video, CreditCard, X, Info } from "lucide-react";
export const amount = (c) => "₹" + c.price.toLocaleString("en-IN");
const first = (c) => c.name.split(" ")[0];
export function Request({ dialog, show, change, actions }) {
  const [reason, select] = useState("I’m not available then"),
    [message, set] = useState(""),
    [send, toggle] = useState(true);
  const { c, title } = dialog,
    person = first(c),
    duration = c.price === 800 ? 15 : 30,
    close = () => show(null);
  const cross = (
    <button type="button" aria-label="Close" className="plain" onClick={close}>
      <X />
    </button>
  );
  return (
    <div
      className="overlay"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {title === "Booking details" ? (
        <section className="drawer" role="dialog">
          <div className="row">
            {cross}
            <em>{person[0]}</em>
            <div>
              <h3>{c.name}</h3>
              <p>{c.info?.split(" · ")[0]}</p>
              <small>{c.info?.split(" · ")[1]}</small>{" "}
              <mark>Respond in {c.expiry}</mark>
            </div>
          </div>
          <div>
            <Video />
            <div>
              Call<h3>Video call · {duration} min</h3>
            </div>
          </div>
          <div>
            <CalendarDays />
            <div>
              When
              <h3>
                {c.date} · {c.time} IST
              </h3>
              <p>
                1 other request for this time — the first one you accept gets
                the slot.
              </p>
            </div>
          </div>
          <div>
            <CreditCard />
            <div>
              Payment<h3>{amount(c)} paid</h3>
              <p>
                Held safely until you accept. Refunded to {person} automatically
                if you decline.
              </p>
            </div>
          </div>
          <div className="note">
            Message from {person}
            <p>
              {person === "Priya"
                ? "“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”"
                : "“Quick fitness Q&A, following up on your last reel.”"}
            </p>
          </div>
          {actions(c)}
        </section>
      ) : (
        <section role="dialog" className="panel decline">
          <div className="row">
            <h2>Decline {person}’s request?</h2>
            {cross}
          </div>
          <p>
            {c.date} · {c.time.split(" – ")[0]} {c.time.slice(-2)} · Video ·{" "}
            {duration} min · {amount(c)}
          </p>
          <b>Reason</b>
          <div className="choices">
            {[
              "I’m not available then",
              "Not something I offer",
              "Fully booked this week",
              "Other",
            ].map((s) => (
              <button
                key={s}
                className={s === reason ? "" : "light"}
                onClick={() => select(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <b>Message for {person}</b> (optional)
          <p>{person} will see this. A short note on why helps.</p>
          <textarea
            aria-label="Message"
            maxLength={300}
            value={message}
            onChange={(e) => set(e.target.value)}
            placeholder={
              "e.g. “So sorry " +
              person +
              ", I’m travelling that day — would love to chat another time!”"
            }
          />
          <small>{message.length} / 300</small>
          <label>
            <input
              type="checkbox"
              checked={send}
              onChange={(e) => toggle(e.target.checked)}
            />
            Send my booking link so {person} can pick another time
          </label>
          <p>They’ll see your open times for the next 30 days.</p>
          <div className="notice">
            <Info />
            {person} gets their {amount(c)} back automatically. The slot opens
            up for others.
          </div>
          <div className="row">
            <button className="light" onClick={close}>
              Cancel
            </button>
            <button
              className="danger"
              onClick={() => change(c, "declined", { reason, message, send })}
            >
              Decline request
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
export function CallAlert({ call, live, close, join, remind }) {
  return (
    <section className="callAlert">
      <div className="row">
        <em>{call.name[0]}</em>
        <div>
          <small>{live ? "🔴 LIVE NOW" : "STARTS IN 10 MIN"}</small>
          <h3>
            {live
              ? first(call) + " is waiting — your call has started"
              : "Your call with " + first(call) + " is coming up"}
          </h3>
          <p>
            {call.name} · Video · {call.price === 800 ? 15 : 30} min
          </p>
        </div>
        <button aria-label="Close" className="plain" onClick={close}>
          <X />
        </button>
      </div>
      <div className="row">
        <button className="light" onClick={live ? close : remind}>
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button className={live ? "danger" : ""} onClick={join}>
          <Video />
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </section>
  );
}
