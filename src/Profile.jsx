import React, { useState, useRef } from "react";
import { User, Plus, Image, TriangleAlert } from "lucide-react";
export function ErrorLine({ text }) {
  return text ? (
    <div role="alert" className="warning">
      <TriangleAlert size={14} />
      {text}
    </div>
  ) : null;
}
export default function Profile({ finish }) {
  const [photo, pick] = useState(""),
    [missing, setMissing] = useState(false),
    [source, load] = useState(""),
    [error, warn] = useState(""),
    [zoom, setZoom] = useState(1),
    [pos, move] = useState([0, 0]),
    [user, set] = useState({ First: "", Last: "", username: "" }),
    [failed, fail] = useState(false);
  const input = useRef(),
    img = useRef(),
    drag = useRef();
  const taken =
    user.username &&
    (user.username.toLowerCase() === "aanya" ||
      !!localStorage.getItem("public:" + user.username));
  const full =
    Object.values(user).every((v) => v.trim()) &&
    /^[\w.]{3,30}$/.test(user.username);
  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    load("");
    setMissing(false);
    warn("");
    setZoom(1);
    move([0, 0]);
    fail(false);
    if (!["image/png", "image/jpeg"].includes(file.type))
      return warn("Please use a PNG or JPG under 5MB.");
    if (file.size > 5 * 1024 * 1024)
      return warn("This file is too large. Please use a PNG or JPG under 5MB.");
    const reader = new FileReader();
    reader.onerror = () => fail(true);
    reader.onload = () => load(reader.result);
    reader.readAsDataURL(file);
  }
  function save() {
    const canvas = document.createElement("canvas"),
      image = img.current;
    if (!image?.naturalWidth) return;
    canvas.width = canvas.height = 360;
    const { naturalWidth: w, naturalHeight: h } = image,
      side = (Math.min(w, h) * 280) / 376 / zoom;
    canvas
      .getContext("2d")
      .drawImage(
        image,
        (w - side) / 2 - (pos[0] * side) / 280,
        (h - side) / 2 - (pos[1] * side) / 280,
        side,
        side,
        0,
        0,
        360,
        360,
      );
    pick(canvas.toDataURL("image/jpeg", 0.9));
    load("");
  }
  function update(e) {
    set({ ...user, [e.target.name]: e.target.value });
  }
  function cancel() {
    setMissing(!photo);
    load("");
    fail(false);
  }
  return (
    <form
      className="card profile"
      onSubmit={(e) => {
        e.preventDefault();
        if (!taken && full && !error) finish({ ...user, photo });
      }}
    >
      <h1>Complete your profile</h1>
      <p>This is how fans will see you.</p>
      <label
        className={"avatar " + (error || missing ? "invalid" : "")}
        tabIndex={0}
        role="button"
        aria-label="Upload profile photo"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            input.current.click();
          }
        }}
      >
        {photo ? (
          <img src={photo} alt="Profile" />
        ) : (
          <>
            <User />
            <Plus />
          </>
        )}
        <input
          ref={input}
          hidden
          type="file"
          accept="image/png,image/jpeg"
          onChange={upload}
          onCancel={() => setMissing(!photo)}
        />
      </label>
      {photo && (
        <button
          className="plain replace"
          type="button"
          onClick={() => input.current.click()}
        >
          Replace Photo
        </button>
      )}
      <ErrorLine text={error || (missing && "No profile picture uploaded.")} />
      {error && (
        <button
          type="button"
          className="plain replace"
          onClick={() => warn("")}
        >
          Dismiss
        </button>
      )}
      <div className="row">
        {["First", "Last"].map((n) => (
          <label key={n}>
            {n} Name
            <input name={n} value={user[n]} onChange={update} required />
          </label>
        ))}
      </div>
      <label>
        Username
        <input
          name="username"
          value={user.username}
          onChange={update}
          required
          maxLength={30}
          aria-invalid={!!taken}
        />
      </label>
      {taken && (
        <>
          <ErrorLine text="This username is already taken." />
          <div className="suggest">
            Try:{" "}
            {["aanya.kapoor", "aanya_k", "itsaanya"].map((u) => (
              <button
                type="button"
                key={u}
                className="plain"
                onClick={() => set({ ...user, username: u })}
              >
                {u}
              </button>
            ))}
          </div>
        </>
      )}
      <p>creators.app/{user.username}</p>
      <button className={photo ? "purple" : ""} disabled={!full || !!error}>
        Continue
      </button>
      {(source || failed) && (
        <div className="overlay crop">
          <section className="panel" role="dialog">
            <h2>{failed ? "Upload failed" : "Crop your photo"}</h2>
            <p>
              {failed
                ? "Check your connection and try again."
                : "For best results, use a PNG or JPG image at least 300 × 300px."}
            </p>
            {failed ? (
              <div className="photoStage">
                <TriangleAlert />
                Upload failed
              </div>
            ) : (
              <>
                <div
                  className="photoStage"
                  onPointerDown={(e) => {
                    drag.current = [e.clientX, e.clientY, ...pos];
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!drag.current) return;
                    let [x, y, a, b] = drag.current,
                      limit = 188 * zoom - 140;
                    move(
                      [
                        a +
                          ((e.clientX - x) * 376) / e.currentTarget.offsetWidth,
                        b +
                          ((e.clientY - y) * 376) / e.currentTarget.offsetWidth,
                      ].map((v) => Math.max(-limit, Math.min(limit, v))),
                    );
                  }}
                  onPointerUp={() => (drag.current = null)}
                  onPointerCancel={() => (drag.current = null)}
                >
                  <img
                    ref={img}
                    src={source}
                    alt="Crop preview"
                    draggable={false}
                    onError={() => fail(true)}
                    style={{
                      transform:
                        "translate(" +
                        pos.map((v) => v / 3.76 + "%").join(",") +
                        ") scale(" +
                        zoom +
                        ")",
                    }}
                  />
                  <i />
                </div>
                <div className="row">
                  <Image />
                  <input
                    aria-label="Zoom"
                    type="range"
                    min="1"
                    max="3"
                    step=".01"
                    value={zoom}
                    onChange={(e) => {
                      setZoom(+e.target.value);
                      move([0, 0]);
                    }}
                  />
                  <Image />
                </div>
              </>
            )}
            <div className="row">
              <button type="button" className="plain" onClick={cancel}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => (failed ? input.current.click() : save())}
              >
                {failed ? "Try Again" : "Save Photo"}
              </button>
            </div>
          </section>
        </div>
      )}
    </form>
  );
}
