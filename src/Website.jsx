import React, { useState } from "react";
import { Image, CreditCard, Link, Check } from "lucide-react";
import "@fontsource-variable/geist";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import "./website.css";
const colors = {
  Purple: "#5930ff",
  Charcoal: "#111111",
  Orange: "#fc5000",
  Red: "#e52921",
};
const fonts = ["Geist", "Figtree", "DM Sans", "Urbanist"];
function Gallery({ extra }) {
  return (
    <div className="gallery">
      <div>
        <Image />
      </div>
      <div>
        <Image />
      </div>
      <div>
        <Image />
      </div>
      {extra && <div>+3</div>}
    </div>
  );
}
function SitePreview({ profile, font, color }) {
  const name = profile.First + " " + profile.Last;
  return (
    <div
      className="sitePreview"
      style={{ "--accent": color, fontFamily: font + " Variable, sans-serif" }}
    >
      <div className="address">
        ●　●　●　<span>creators.app/{profile.username}</span>
      </div>
      <div className="miniNav">
        <b>Home</b>　 Exclusives{" "}
        <div>
          Log In　<span>Join</span>　☼
        </div>
      </div>
      <div className="miniColumns">
        <div>
          <div className="cover">
            {profile.photo ? (
              <img src={profile.photo} alt="" />
            ) : (
              <svg viewBox="0 0 210 220" aria-hidden="true">
                <path fill="#514343" d="M0 178q44-18 110-9t100-5v56H0z" />
                <path
                  fill="none"
                  stroke="#1d1921"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M47 186L64 139 93 142 130 92 187 47 M124 99L179 45 M122 104L136 130 162 145 M106 122L93 161 110 183"
                />
                <circle cx="140" cy="115" r="12" fill="#1d1921" />
              </svg>
            )}
          </div>
          <em>
            {profile.photo ? (
              <img alt="" src={profile.photo} />
            ) : (
              profile.First[0]
            )}
          </em>
          <h3>
            {name} <Check />
          </h3>
          <p>
            Yoga, movement and mindful living. Join my community for exclusive
            classes and daily practice.
          </p>
          <span>Send Energy</span>　Connect ⌄<h4>Highlights</h4>Yoga　　
          Fitness　　 Bali　　 Travel
        </div>
        <div>
          <b>All　　 Members Only　　 Public</b>
          <h4>Recent</h4>
          <p>⚡ Pinned · 1d ago</p>
          <Gallery extra />
          <h4>Sunday market haul + what’s in my studio bag this week</h4>
          <p>2h ago</p>
          <p>
            Three things I wish someone told me before my first year of teaching
            yoga. Your body will not look like your students’ bodies, and it’s a
            practice, not a performance.
          </p>
          <p>5h ago</p>
          <Gallery />
          <h4>Studio shoot</h4>
        </div>
        <div>
          <div className="liveBox">
            UPCOMING LIVE<h3>Live Q&A: Building a Slow Morning Routine</h3>Set
            Reminder
          </div>
          <h4>Subscriptions</h4>
          {["Community", "Inner Circle"].map((n, i) => (
            <div className="subBox" key={n}>
              {n}
              <h3>₹{i ? 599 : 199} / mo</h3>
              <p>Exclusive posts and videos</p>
              <span>Subscribe</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default function Website({ profile, finish }) {
  const [color, paint] = useState(colors.Purple),
    [font, choose] = useState("Geist");
  return (
    <main className="website">
      <h1>Here’s your website</h1>
      <p>Preview and customize the look — you can always change this later.</p>
      <div className="customize">
        <SitePreview {...{ profile, color, font }} />
        <div>
          <section>
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <p>Color</p>
            <div className="swatches">
              {Object.entries(colors).map(([name, c]) => (
                <button
                  className="plain"
                  key={c}
                  aria-pressed={color === c}
                  onClick={() => paint(c)}
                >
                  <i style={{ background: c }} />
                  {name}
                </button>
              ))}
            </div>
            <p>Font</p>
            {fonts.map((f) => (
              <button
                key={f}
                className="fontChoice"
                style={{ fontFamily: f + " Variable, sans-serif" }}
                aria-pressed={font === f}
                onClick={() => choose(f)}
              >
                Aa　{f}
              </button>
            ))}
          </section>
          <section>
            <div>
              <Image /> Post exclusive content for your subscribers
            </div>
            <div>
              <CreditCard /> Sell memberships & one-off unlocks
            </div>
            <div>
              <Link /> Replace every other bio link with this one
            </div>
          </section>
        </div>
      </div>
      <footer>
        <button onClick={() => finish({ ...profile, color, font })}>
          Complete Building the Website
        </button>
        <button className="light" onClick={() => finish(profile)}>
          Skip to Dashboard
        </button>
      </footer>
    </main>
  );
}
