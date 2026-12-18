import { Request, CallAlert, amount } from "./Requests";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "./style.css";
import Auth from "./Auth";
import Availability, { initial } from "./Availability";
import "./match.css";
import {
  House,
  CalendarDays,
  MessageSquare,
  ChartColumn,
  Handshake,
  Zap,
  CalendarCheck,
  Wallet,
  BookOpen,
  ChevronsUpDown,
  ChevronRight,
  ArrowUpRight,
  Menu,
  X,
  Video,
  Radio,
  TrendingUp,
  Sparkles,
  LogOut,
} from "lucide-react";
const nav = [
  [House, "Home"],
  [CalendarDays, "Bookings"],
  [MessageSquare, "Messages"],
  [ChartColumn, "Analytics"],
  [Handshake, "Brands & Work"],
  [Zap, "DM Automation"],
  [CalendarCheck, "Scheduling Posts"],
  [Wallet, "Wallet & Earnings"],
  [BookOpen, "Learn & Earn"],
];
const examples = [
  [
    "Priya Sharma",
    "Thu, Oct 8",
    "4:00 – 4:30 PM",
    1500,
    "@priya.wellness · First-time booking",
    "22h",
  ],
  [
    "Rohan Mehta",
    "Fri, Oct 9",
    "11:00 – 11:15 AM",
    800,
    "@rohan.lifts · Booked 2 calls before",
    "40h",
  ],
  ["Kabir Singh", "Mon, Oct 5", "4:00 – 4:30 PM", 1500],
  ["Ananya Rao", "Wed, Oct 7", "6:00 – 6:15 PM", 800],
  ["Meera Iyer", "Sat, Oct 10", "12:00 – 12:30 PM", 1500],
  ["Arjun Patel", "Thu, Oct 1", "2:00 – 2:30 PM", 1500],
].map(([name, date, time, price, info, expiry], i) => ({
  name,
  date,
  time,
  price,
  info,
  expiry,
  status: i < 2 ? "pending" : i === 5 ? "past" : "upcoming",
}));
function read(id) {
  return (
    JSON.parse(localStorage.getItem("creator:" + id)) || {
      First: "Aanya",
      Last: "Kapoor",
      username: "aanya",
      calls: examples,
    }
  );
}
function App() {
  const [id, sign] = useState(sessionStorage.creator),
    [data, set] = useState(() => read(id)),
    [page, route] = useState("Bookings"),
    [dialog, show] = useState(null),
    [menu, toggle] = useState(false),
    [toast, note] = useState("");
  const timer = React.useRef();
  const [phase, phaseSet] = useState("ready"),
    [alert, alertSet] = useState(false);
  const reminder = React.useRef();
  function notify(message) {
    note(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => note(""), 5500);
  }
  function write(next, key = id) {
    try {
      localStorage.setItem("creator:" + key, JSON.stringify(next));
      localStorage.setItem(
        "public:" + next.username,
        JSON.stringify({
          name: next.First + " " + next.Last,
          color: next.color,
          font: next.font,
          settings: next.settings || initial,
        }),
      );
      set(next);
      return true;
    } catch {
      notify("Storage full. Try a smaller profile image.");
      return false;
    }
  }
  function go(p) {
    note("");
    route(p);
    show(null);
    toggle(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") {
        show(null);
        toggle(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  if (location.hash.startsWith("#booking/")) {
    let profile = JSON.parse(
      localStorage.getItem(
        "public:" + decodeURIComponent(location.hash.slice(9)),
      ),
    );
    return (
      <main className="auth">
        <section className="panel">
          <h1
            style={{
              color: profile?.color,
              fontFamily:
                profile?.font && profile.font + " Variable, sans-serif",
            }}
          >
            {profile?.name || "Booking page unavailable"}
          </h1>
          {profile && (
            <>
              <p>{profile.settings.zone}</p>
              {profile.settings.hours.map(
                (slots, i) =>
                  slots.length > 0 && (
                    <p key={i}>
                      {"Mon Tue Wed Thu Fri Sat Sun".split(" ")[i]} ·{" "}
                      {slots.map((s) => s.join(" – ")).join(", ")}
                    </p>
                  ),
              )}
              <b>
                15 min · ₹{profile.settings.price[0]} / 30 min · ₹
                {profile.settings.price[1]}
              </b>
            </>
          )}
        </section>
      </main>
    );
  }
  if (!id)
    return (
      <Auth
        enter={(key, profile) => {
          if (write({ ...read(key), ...profile }, key)) {
            sessionStorage.creator = key;
            sign(key);
          }
        }}
      />
    );
  const { calls, settings, username } = data;
  const pending = calls.filter((c) => c.status === "pending"),
    upcoming = calls
      .filter((c) => c.status === "upcoming")
      .sort(
        (a, b) => Date.parse(a.date + " 2026") - Date.parse(b.date + " 2026"),
      ),
    next = upcoming[0];
  function change(c, status, decision) {
    if (
      write({
        ...data,
        calls: calls.map((a) => (a === c ? { ...a, status, decision } : a)),
      })
    ) {
      show(null);
      notify(
        status === "declined" ? (
          <>
            ✓　Request declined · {c.name.split(" ")[0]} is refunded {amount(c)}{" "}
            <button
              className="plain"
              onClick={() => {
                write(data);
                note("");
              }}
            >
              Undo
            </button>
          </>
        ) : status === "cancelled" ? (
          "Call cancelled · " + c.name + " refunded"
        ) : (
          "✓　Booking " + (status === "past" ? "completed" : "accepted")
        ),
      );
    }
  }
  const manage = (
    <button className="light" onClick={() => go("settings")}>
      <CalendarDays />
      Manage availability & Pricing
    </button>
  );
  function details(c) {
    show({ title: "Booking details", c });
  }
  function actions(c) {
    return (
      <div className="row">
        {c.status === "pending" ? (
          <>
            <button
              className="light"
              onClick={() => show({ title: "Decline request?", c })}
            >
              Decline
            </button>
            <button onClick={() => change(c, "upcoming")}>Accept</button>
          </>
        ) : (
          c.status === "upcoming" && (
            <>
              <button
                className="light"
                onClick={() => show({ title: "Cancel booking?", c })}
              >
                Cancel booking
              </button>
              {c === next && phase !== "later" && (
                <button onClick={() => show({ title: "Demo video call", c })}>
                  {phase === "live" ? "Join now" : "Join call"}
                </button>
              )}
            </>
          )
        )}
      </div>
    );
  }
  const summary = (c) => (
    <div>
      <b>{c.name}</b>
      <p>
        {c.date} · {c.time}
      </p>
      <p>
        Video · {c.price === 800 ? 15 : 30} min · ₹
        {c.price.toLocaleString("en-IN")}
      </p>
    </div>
  );
  return (
    <>
      <aside className={menu ? "visible" : ""}>
        <b className="brand">
          <i />
          Creators.app
        </b>
        <small>YOUR WEBSITE</small>
        <button
          className="site light"
          onClick={() => window.open("#booking/" + username, "_blank")}
        >
          <em>{data.First[0] + data.Last[0]}</em>creators.app/{username}
          <ChevronRight />
        </button>
        {nav.map(([Icon, n], i) => (
          <React.Fragment key={n}>
            {[0, 4, 7].includes(i) && (
              <small>{i === 0 ? "OVERVIEW" : i === 4 ? "MAIN" : "MORE"}</small>
            )}
            <button
              className={i === (page === "Home" ? 0 : 1) ? "light" : "plain"}
              disabled={i > 1}
              onClick={() => {
                if (page === "settings") {
                  toggle(false);
                  window.dispatchEvent(
                    new CustomEvent("leaveSchedule", {
                      detail: i ? "back" : "home",
                    }),
                  );
                  return;
                }
                go(i ? "Bookings" : "Home");
                alertSet(!i);
              }}
            >
              <Icon />
              {n}
              {i === 4 && <strong>3</strong>}
            </button>
          </React.Fragment>
        ))}
        <button
          className="light account"
          onClick={() => show({ title: "Account" })}
        >
          <em>
            {data.photo ? (
              <img src={data.photo} />
            ) : (
              data.First[0] + data.Last[0]
            )}
          </em>
          <div>
            {data.First} {data.Last}
            <p>{id}</p>
          </div>
          <ChevronsUpDown />
        </button>
      </aside>
      {menu && <div className="shade" onClick={() => toggle(false)} />}
      <main
        className={
          "workspace " +
          (page === "settings" ? "schedule" : settings ? "managed" : "intro")
        }
      >
        <button
          className="plain hamburger"
          aria-label="Menu"
          onClick={() => toggle(true)}
        >
          <Menu /> Creators.app
        </button>
        {page === "Home" ? (
          <div className="home">
            <h1>Good afternoon, {data.First}</h1>
            <p>Here’s what’s happening on your page today.</p>
            <div>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <section key={n}>
                  <i />
                  <i />
                  {n > 4 && (
                    <>
                      <i />
                      <i />
                      <i />
                    </>
                  )}
                </section>
              ))}
            </div>
          </div>
        ) : page === "settings" ? (
          <Availability
            username={username}
            settings={settings || initial}
            back={(target) => {
              go(target === "home" ? "Home" : "Bookings");
              alertSet(target === "home");
            }}
            notify={notify}
            save={(s, target) => {
              if (write({ ...data, settings: s })) {
                if (target !== "tab") {
                  go(target === "home" ? "Home" : "Bookings");
                  alertSet(target === "home");
                }
                notify("Availability saved");
                return true;
              }
              return false;
            }}
          />
        ) : (
          <>
            <header>
              <div>
                <h1>Bookings</h1>
                <p>
                  {settings
                    ? "Manage 1:1 call requests from fans and brands, and your upcoming calls."
                    : "Get booked for 1:1 calls by fans and brands."}
                </p>
              </div>
              {settings && manage}
            </header>
            {!settings ? (
              <>
                <article className="hero">
                  <small>BOOKINGS · 1:1 CALLS</small>
                  <h2>
                    Get paid for your time,
                    <br />
                    and let brands come to you
                  </h2>
                  <p>
                    Fans book paid video or voice calls with you. Brands book
                    calls to talk collabs. You set the hours and prices — and
                    approve every request.
                  </p>
                  <button className="light" onClick={() => go("settings")}>
                    Set up bookings <ArrowUpRight />
                  </button>
                  <p>
                    Takes about 3 minutes. Nothing goes live until you share
                    your link.
                  </p>
                  <div className="rings">
                    <div>
                      <b>Priya Sharma</b>　 ₹1,500
                      <br />
                      <small>Video · 30 min · Thu 4:00 PM</small>
                      <div className="row">
                        <span>Decline</span>
                        <span>Accept</span>
                      </div>
                    </div>
                    <small>☞ Nike wants a collab call</small>
                  </div>
                </article>
                <section className="steps">
                  <small>GET STARTED · 2 STEPS + 2 OPTIONAL</small>
                  <div>
                    <div>
                      <em>1</em>
                      <h3>Set your hours & prices</h3>
                      <p>
                        Pick when people can book you and what each call costs —
                        all on one page.
                      </p>
                      <button onClick={() => go("settings")}>
                        <CalendarDays />
                        Set hours & prices
                      </button>
                    </div>
                    <div>
                      <em>2</em>
                      <h3>
                        Let AI take brand calls　<small>Optional</small>
                      </h3>
                      <p>
                        Your AI agent talks in your voice, finds out budget and
                        timeline, and sends you a summary.
                      </p>
                      <button
                        className="light"
                        onClick={() => write({ ...data, ai: !data.ai })}
                      >
                        {data.ai ? "Turn off AI agent" : "Enable AI agent"}
                      </button>
                    </div>
                  </div>
                </section>
              </>
            ) : (
              <>
                <div className="stats">
                  {[
                    "live streams",
                    "video calls",
                    "audio calls",
                    "bookings",
                  ].map((n) => (
                    <section key={n}>
                      <div>
                        <Radio />
                        <div>
                          Total {n}
                          <h3>1,000</h3>
                        </div>
                      </div>
                      <p>
                        <TrendingUp /> <b>+12</b> from last week
                      </p>
                    </section>
                  ))}
                </div>
                <div className="columns dashboard">
                  <div>
                    <button
                      className="plain right"
                      onClick={() => show({ title: "Past calls" })}
                    >
                      Past calls <ChevronRight />
                    </button>
                    <div className="row">
                      <small>NEEDS YOUR RESPONSE　{pending.length}</small>
                      <small>
                        Unanswered requests expire after 48h, or 2h before the
                        call
                      </small>
                    </div>
                    {pending.map((c) => (
                      <section key={c.name}>
                        <div className="row">
                          <em>{c.name[0]}</em>
                          <div>
                            <b>{c.name}</b>　<Video /> Video ·{" "}
                            {c.price === 800 ? 15 : 30} min<p>{c.info}</p>
                          </div>
                          <div className="amount">
                            <b>₹{c.price.toLocaleString("en-IN")}</b>
                            <mark>Respond in {c.expiry}</mark>
                          </div>
                        </div>
                        <p>
                          <CalendarDays /> {c.date} · {c.time}
                        </p>
                        <div className="row">
                          <button className="plain" onClick={() => details(c)}>
                            View details <ChevronRight />
                          </button>
                          {actions(c)}
                        </div>
                      </section>
                    ))}
                    {!pending.length && (
                      <p>No requests waiting for your response.</p>
                    )}
                    <small>UPCOMING　{upcoming.length}</small>
                    <section className="list">
                      {upcoming.map((c) => (
                        <div key={c.name} className="row">
                          <div className="date">
                            {c.name === "Kabir Singh"
                              ? "TODAY"
                              : c.date.slice(0, 3)}
                            <h3>{c.date.split(" ").pop()}</h3>
                          </div>
                          <em>{c.name[0]}</em>
                          <button className="plain" onClick={() => details(c)}>
                            <div>
                              <b>{c.name}</b>
                              <p>
                                <Video /> {c.time} · Video ·{" "}
                                {c.price === 800 ? 15 : 30} min · {amount(c)}
                              </p>
                            </div>
                          </button>
                          {c === next && (
                            <span className={"counter " + phase}>
                              {phase === "live"
                                ? "● Live"
                                : phase === "ready"
                                  ? "◷ Starts in 8 min"
                                  : "◷ Starts in 2h 15m"}
                            </span>
                          )}
                          {c === next && phase !== "later" ? (
                            <>
                              <button
                                onClick={() =>
                                  show({ title: "Demo video call", c })
                                }
                              >
                                <Video />{" "}
                                {phase === "live" ? "Join now" : "Join"}
                              </button>
                            </>
                          ) : (
                            <button
                              className="light"
                              onClick={() => details(c)}
                            >
                              Details
                            </button>
                          )}
                          <button
                            className="plain"
                            aria-label={"Options for " + c.name}
                            onClick={() => details(c)}
                          >
                            ···
                          </button>
                        </div>
                      ))}
                      {!upcoming.length && <p>No upcoming calls</p>}
                    </section>
                  </div>
                  <div>
                    {calls.some((c) => c.status === "declined") && (
                      <div className="totals">
                        <section>
                          Needs your response
                          <h2>{String(pending.length).padStart(2, "0")}</h2>
                          <small>Fan requests</small>
                        </section>
                        <section>
                          Upcoming this week
                          <h2>{String(upcoming.length).padStart(2, "0")}</h2>
                          <small>{next?.date}</small>
                        </section>
                        <section>
                          Earned from calls · Oct<h2>₹24,300</h2>
                          <small>+18% vs September</small>
                        </section>
                      </div>
                    )}
                    {next && (
                      <article className={"next " + phase}>
                        <div className="row">
                          <small>
                            {phase === "live" ? "Live now" : "Next call"}
                          </small>
                          <small>
                            {phase === "live"
                              ? "Started 2 min ago"
                              : phase === "ready"
                                ? "in 8 min"
                                : "in 2h 15m"}
                          </small>
                        </div>
                        <div className="row">
                          <em>{next.name[0]}</em>
                          <div>
                            <b>{next.name}</b>
                            <p>
                              {next.name === "Kabir Singh"
                                ? "Today"
                                : next.date}{" "}
                              · {next.time.split(" – ")[0]}{" "}
                              {next.time.slice(-2)} · Video ·{" "}
                              {next.price === 800 ? 15 : 30} min
                            </p>
                          </div>
                        </div>
                        <button
                          className="light full"
                          disabled={phase === "later"}
                          onClick={() =>
                            show({ title: "Demo video call", c: next })
                          }
                        >
                          {phase === "live"
                            ? "Join now"
                            : phase === "later"
                              ? "Opens at 3:50 PM"
                              : "Join call"}
                        </button>
                        <p>
                          {phase === "live"
                            ? next.name.split(" ")[0] + " is waiting for you."
                            : phase === "later"
                              ? "You can join 10 minutes before the call."
                              : "Check your camera and mic in the lobby before joining."}
                        </p>
                      </article>
                    )}
                    <button
                      className="light full"
                      onClick={() => show({ title: "Brand calls" })}
                    >
                      <Sparkles />
                      Your AI agent spoke with 2 brands — Zomato and
                      Lenskart　View all
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>
      {alert && next && phase !== "later" && (
        <CallAlert
          call={next}
          live={phase === "live"}
          close={() => alertSet(false)}
          join={() => {
            alertSet(false);
            show({ title: "Demo video call", c: next });
          }}
          remind={() => {
            alertSet(false);
            clearTimeout(reminder.current);
            reminder.current = setTimeout(() => alertSet(true), 300000);
          }}
        />
      )}
      {dialog?.c?.status === "pending" ? (
        <Request {...{ dialog, show, actions, change }} />
      ) : (
        dialog && (
          <div
            className="overlay"
            onClick={(e) => e.target === e.currentTarget && show(null)}
          >
            <section role="dialog" aria-modal="true" className="panel">
              <div className="row">
                <h2>{dialog.title}</h2>
                <button
                  className="plain"
                  aria-label="Close"
                  onClick={() => show(null)}
                >
                  <X />
                </button>
              </div>
              {dialog.c && (
                <>
                  {summary(dialog.c)}
                  {dialog.title === "Booking details" ? (
                    actions(dialog.c)
                  ) : dialog.title === "Demo video call" ? (
                    <>
                      <p>Simulation · Camera and microphone are off.</p>
                      <button onClick={() => change(dialog.c, "past")}>
                        End call
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() =>
                        change(
                          dialog.c,
                          dialog.c.status === "pending"
                            ? "declined"
                            : "cancelled",
                        )
                      }
                    >
                      Confirm
                    </button>
                  )}
                </>
              )}
              {dialog.title === "Past calls" &&
                calls
                  .filter((c) => c.status === "past")
                  .map((c) => <div key={c.name}>{summary(c)}</div>)}
              {dialog.title === "Brand calls" && (
                <>
                  <p>Zomato · Food campaign</p>
                  <p>Lenskart · Product collaboration</p>
                </>
              )}
              {dialog.title === "Account" && (
                <>
                  <p>{id}</p>
                  <label className="row">
                    Demo call state
                    <select
                      value={phase}
                      onChange={(e) => phaseSet(e.target.value)}
                    >
                      <option value="ready">Starts in 8 min</option>
                      <option value="live">Live now</option>
                      <option value="later">In 2h 15m</option>
                    </select>
                  </label>
                  <button
                    onClick={() => {
                      clearTimeout(reminder.current);
                      alertSet(false);
                      phaseSet("ready");
                      sessionStorage.removeItem("creator");
                      go("Bookings");
                      sign(null);
                    }}
                  >
                    <LogOut /> Log out
                  </button>
                  <button
                    className="light"
                    onClick={() => show({ title: "Reset demo bookings?" })}
                  >
                    Reset demo bookings
                  </button>
                </>
              )}
              {dialog.title === "Reset demo bookings?" && (
                <>
                  <p>
                    This restores the example requests and clears your schedule
                    settings.
                  </p>
                  <button
                    onClick={() => {
                      if (
                        write({
                          ...data,
                          settings: undefined,
                          calls: examples,
                          ai: false,
                        })
                      )
                        go("Bookings");
                    }}
                  >
                    Reset bookings
                  </button>
                </>
              )}
            </section>
          </div>
        )
      )}
      {toast && !dialog && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
