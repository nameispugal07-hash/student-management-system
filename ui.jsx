import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import demo from "./demo.js";
const offline =
  location.pathname.endsWith("demo.html") || document.title.includes("Demo");
async function api(method = "GET", id = "", body, q = "") {
  if (offline) return demo(method, id, body, q);
  const r = await fetch(
    "/api/students" + (id ? "/" + id : "") + "?q=" + encodeURIComponent(q),
    {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  if (!r.ok) throw Error((await r.json()).error);
  if (method === "GET") return r.json();
}
function Directory() {
  const [rows, set] = useState([]),
    [q, search] = useState(""),
    [edit, open] = useState(null),
    [error, warn] = useState(""),
    [revision, reload] = useState(0),
    [busy, lock] = useState(false),
    [dept, filter] = useState("");
  useEffect(() => {
    let active = true;
    const timer = setTimeout(
      () =>
        api("GET", "", undefined, q)
          .then((data) => {
            if (active) set(data);
          })
          .catch((e) => {
            if (active) warn(e.message);
          }),
      130,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q, revision]);
  const visible = rows.filter((r) => !dept || r.department === dept);
  async function save(method, r, data) {
    lock(true);
    warn("");
    try {
      await api(method, r.id, data);
      open(null);
      search("");
      filter("");
      reload((n) => n + 1);
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }
  function launch(row) {
    warn("");
    open(row);
  }
  return (
    <>
      <header>
        <b>
          <i>R</i> Roster
        </b>
        <small>
          {offline ? "Demo · Saved in this browser" : "Student administration"}
        </small>
      </header>
      <main>
        <section>
          <div>
            <small>ACADEMIC RECORDS</small>
            <h1>Student directory</h1>
          </div>
          <button onClick={() => launch({})}>＋ Add student</button>
        </section>
        <article>
          <section>
            <input
              type="search"
              aria-label="Search students"
              placeholder="Search name, roll number, email or department"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Department"
              value={dept}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All departments</option>
              {[...new Set([...rows.map((r) => r.department), dept])]
                .filter(Boolean)
                .sort()
                .map((d) => (
                  <option key={d}>{d}</option>
                ))}
            </select>
          </section>
          {!edit && error && <p role="alert">{error}</p>}
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Student",
                    "Roll number",
                    "Department",
                    "Semester",
                    "Actions",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <i
                        style={{
                          background: ["#dcf6ea", "#e7e5ff", "#ffebd3"][
                            r.id % 3
                          ],
                        }}
                      >
                        {r.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()}
                      </i>
                      <strong>{r.name}</strong>
                      <small>{r.email}</small>
                    </td>
                    <td>{r.roll}</td>
                    <td>{r.department}</td>
                    <td>Sem {r.semester}</td>
                    <td>
                      <button className="link" onClick={() => launch(r)}>
                        Edit
                      </button>
                      <button
                        className="link red"
                        disabled={busy}
                        onClick={() =>
                          confirm(
                            "Delete " + r.name + " from the directory?",
                          ) && save("DELETE", r)
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {visible.length
              ? visible.length + " student" + (visible.length === 1 ? "" : "s")
              : "No students found. Try another search or add a student."}
          </p>
        </article>
        {edit && (
          <dialog
            ref={(el) => {
              if (el && !el.open) el.showModal();
            }}
            onCancel={() => launch(null)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(
                  edit.id ? "PUT" : "POST",
                  edit,
                  Object.fromEntries(new FormData(e.target)),
                );
              }}
            >
              <h2>{edit.id ? "Edit" : "Add"} student</h2>
              {Object.entries({
                name: "Full name",
                roll: "Roll number",
                email: "Email address",
                department: "Department",
                semester: "Semester (1–8)",
              }).map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    required
                    name={k}
                    defaultValue={edit[k]}
                    type={
                      k === "email"
                        ? "email"
                        : k === "semester"
                          ? "number"
                          : "text"
                    }
                    min="1"
                    max="8"
                    maxLength={
                      { name: 80, email: 150, department: 50, roll: 24 }[k]
                    }
                    pattern={k === "roll" ? "[a-zA-Z0-9\\-]+" : undefined}
                  />
                </label>
              ))}
              {error && <p role="alert">{error}</p>}
              <section>
                <button
                  type="button"
                  className="link"
                  onClick={() => launch(null)}
                >
                  Cancel
                </button>
                <button disabled={busy}>Save student</button>
              </section>
            </form>
          </dialog>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<Directory />);
