import React, { useEffect, useState } from "react";
import { ArrowLeft, Mail, Smartphone, Eye, EyeOff } from "lucide-react";
import Profile, { ErrorLine } from "./Profile";
import "./auth.css";
import Website from "./Website";
function Code({ value, type, error, clear }) {
  const [seconds, tick] = useState(30);
  useEffect(() => {
    if (seconds) {
      const timeout = setTimeout(() => tick(seconds - 1), 1000);
      return () => clearTimeout(timeout);
    }
  }, [seconds]);
  return (
    <>
      <div className="digits">
        {Array.from({ length: 6 }, (_, i) => (
          <input
            key={i}
            autoFocus={!i}
            aria-label={"Digit " + (i + 1)}
            aria-invalid={!!error}
            inputMode="numeric"
            autoComplete={i ? "off" : "one-time-code"}
            value={value[i] || ""}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !e.target.value) {
                e.preventDefault();
                type(value.slice(0, -1));
                e.target.previousElementSibling?.focus();
                clear("");
              }
            }}
            onChange={(e) => {
              let digits = e.target.value.replace(/\D/g, "");
              let result = (
                value.slice(0, i) +
                digits +
                (digits.length === 1 ? value.slice(i + 1) : "")
              ).slice(0, 6);
              type(result);
              clear("");
              if (digits)
                e.target.parentElement.children[
                  Math.min(i + digits.length, result.length, 5)
                ].focus();
            }}
          />
        ))}
      </div>
      <ErrorLine text={error} />
      <div className="resend">
        Didn’t get a code?{" "}
        <button
          className="plain"
          disabled={seconds > 0}
          type="button"
          onClick={() => {
            tick(30);
            type("");
            clear("");
          }}
        >
          {seconds
            ? "Resend in 00:" + String(seconds).padStart(2, "0")
            : "Resend"}
        </button>
      </div>
      <button disabled={value.length !== 6}>Verify</button>
    </>
  );
}
export default function Auth({ enter }) {
  const [page, go] = useState("start"),
    [mobile, toggle] = useState(false),
    [id, set] = useState(""),
    [value, type] = useState(""),
    [show, reveal] = useState(false),
    [error, warn] = useState("");
  const start = page === "start",
    otp = page === "otp",
    login = page === "login",
    forgot = page === "forgot",
    sent = page === "sent",
    create = page === "create";
  const valid = mobile
    ? /^\d{10}$/.test(id)
    : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(id);
  const strong =
    value.length >= 8 &&
    /[a-z]/i.test(value) &&
    /\d/.test(value) &&
    /[^a-z0-9\s]/i.test(value);
  const weak = create && value.length > 0 && !strong;
  const [profile, customize] = useState(null);
  if (profile)
    return <Website profile={profile} finish={(data) => enter(id, data)} />;
  const phone =
    "+91 " + id.slice(0, 5) + (id.length > 5 ? " " + id.slice(5) : "");
  function next(p) {
    go(p);
    type("");
    warn("");
    reveal(false);
  }
  function submit(e) {
    e.preventDefault();
    if (start) {
      if (!valid)
        return warn(
          mobile
            ? "Please enter a valid mobile number."
            : "Please enter a valid email address.",
        );
      return next(
        mobile
          ? "otp"
          : id.toLowerCase() === "aanya@example.com" ||
              localStorage.getItem("creator:" + id)
            ? "login"
            : "create",
      );
    }
    if (otp) {
      if (value !== "123456") return warn("That code didn’t match. Try again.");
      return localStorage.getItem("creator:" + id)
        ? enter(id)
        : next("profile");
    }
    if (forgot) return next("sent");
    if (sent) return next("login");
    if (create && strong) return next("profile");
    if (login) {
      if (/^(wrong|incorrect|invalid)/i.test(value))
        return warn("Incorrect password. Try again or reset it.");
      return enter(id);
    }
  }
  return (
    <main className={"auth " + (start ? "entry" : "")}>
      <div className="backdrop" aria-hidden="true">
        <small>PLACEHOLDER EYEBROW TEXT</small>
        <h1>
          Lo-Fi Dummy Headline Goes
          <br />
          Here
        </h1>
        <div />
      </div>
      {page === "profile" ? (
        <Profile finish={customize} />
      ) : (
        <form
          className={"card " + page}
          noValidate
          onSubmit={submit}
          key={page}
        >
          {start ? (
            <>
              <div className="logo" />
              <h2>Welcome to Creators.app</h2>
              <p>Please sign in or sign up below.</p>
              <div className="row">
                <label htmlFor="identifier">
                  {mobile ? "Mobile number" : "Email"}
                </label>
                <button
                  type="button"
                  className="plain"
                  onClick={() => {
                    toggle(!mobile);
                    set("");
                    warn("");
                  }}
                >
                  {mobile ? <Mail /> : <Smartphone />} Use{" "}
                  {mobile ? "Email" : "Mobile Number"}
                </button>
              </div>
              <input
                id="identifier"
                type={mobile ? "tel" : "email"}
                aria-invalid={!!error}
                placeholder={mobile ? "+91 00000 00000" : "you@email.com"}
                value={mobile && id ? phone : id}
                onChange={(e) => {
                  const text = e.target.value;
                  set(
                    mobile
                      ? text
                          .replace(/^\+91\s?/, "")
                          .replace(/\D/g, "")
                          .slice(-10)
                      : text.trim().toLowerCase(),
                  );
                  warn("");
                }}
              />
              <ErrorLine text={error} />
              <button disabled={!id}>
                {mobile ? "Send Code" : "Continue with Email"}
              </button>
              {!mobile && (
                <footer>
                  {["Google", "Apple"].map((name, i) => (
                    <button
                      type="button"
                      className="light"
                      key={name}
                      onClick={() => {
                        set("aanya@example.com");
                        next(name);
                      }}
                    >
                      {i ? (
                        <svg viewBox="0 0 24 24" fill="black">
                          <path d="M17 0q0 5-5 6 0-5 5-6M21 9q-5 5 1 9c-5 10-6 3-10 5-5 3-10-6-9-12Q5 4 12 7q6-3 9 2" />
                        </svg>
                      ) : (
                        <strong className="google">G</strong>
                      )}
                      Sign in with {name}
                    </button>
                  ))}
                </footer>
              )}
            </>
          ) : (
            <>
              <button
                className="plain"
                type="button"
                aria-label="Back"
                onClick={() =>
                  next(forgot ? "login" : sent ? "forgot" : "start")
                }
              >
                <ArrowLeft />
              </button>
              {otp ? (
                <>
                  <label>Enter verification code</label>
                  <p>We sent a 6-digit code to {phone}.</p>
                  <Code {...{ value, type, error, clear: warn }} />
                </>
              ) : (
                <>
                  <div className="row identity">
                    {id}
                    <button
                      type="button"
                      className="plain"
                      onClick={() => next("start")}
                    >
                      Edit
                    </button>
                  </div>
                  {["Apple", "Google"].includes(page) ? (
                    <>
                      <h2>Sign in with {page}</h2>
                      <p>Demo account · No external sign-in required</p>
                      <button type="button" onClick={() => enter(id)}>
                        Continue as Aanya Kapoor
                      </button>
                    </>
                  ) : (
                    <>
                      <label htmlFor="secret">
                        {sent
                          ? "Check your inbox"
                          : forgot
                            ? "Reset your password"
                            : login
                              ? "Enter your password"
                              : "Create a password"}
                      </label>
                      <p>
                        {sent
                          ? "We’ve sent a password reset link to " + id + "."
                          : forgot
                            ? "We’ll send a reset link to the email above."
                            : login
                              ? "Welcome back! Enter your password to continue."
                              : "You’re creating a new Creators.app account."}
                      </p>
                      {!sent && !forgot && (
                        <>
                          <div className="secret">
                            <input
                              id="secret"
                              aria-invalid={!!error || weak}
                              placeholder={
                                login
                                  ? "Enter your password"
                                  : "Create a password"
                              }
                              type={show ? "text" : "password"}
                              value={value}
                              onChange={(e) => {
                                type(e.target.value);
                                warn("");
                              }}
                            />
                            <button
                              type="button"
                              aria-label="Toggle password visibility"
                              className="plain"
                              onClick={() => reveal(!show)}
                            >
                              {show ? <EyeOff /> : <Eye />}
                            </button>
                          </div>
                          <ErrorLine
                            text={
                              weak
                                ? "Password must be 8+ characters and include a letter, a number, and a symbol."
                                : error
                            }
                          />
                        </>
                      )}
                      {login && (
                        <button
                          className="plain right"
                          type="button"
                          onClick={() => next("forgot")}
                        >
                          Forgot password?
                        </button>
                      )}
                      {create && !weak && (
                        <div className="hint">
                          Use 8+ characters with a mix of letters, numbers &
                          symbols.
                        </div>
                      )}
                      <button disabled={create ? !strong : login && !value}>
                        {login
                          ? "Log In"
                          : sent
                            ? "Back to Log In"
                            : forgot
                              ? "Send Reset Link"
                              : "Create Account"}
                      </button>
                      {sent && (
                        <div className="hint">
                          Didn’t get it?{" "}
                          <button
                            type="button"
                            className="plain"
                            onClick={() => warn("Reset link resent")}
                          >
                            {error || "Resend link"}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </form>
      )}
    </main>
  );
}
