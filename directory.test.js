import test from "node:test";
import assert from "node:assert/strict";
import demo from "./demo.js";
const roll = "QA" + Date.now();
const row = {
  name: "Test Example",
  roll,
  email: roll + "@example.org",
  department: "CSE",
  semester: "4",
};
test("Demo CRUD, duplicate checks and case insensitive search", () => {
  const memory = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => memory.set(k, v),
    },
  });
  const find = () => demo("GET", null, null, roll.toLowerCase());
  demo("POST", null, { ...row });
  const [{ id }] = find();
  assert.throws(() => demo("POST", null, { ...row }), /already exists/);
  demo("PUT", id, { ...row, name: "New Name" });
  assert.equal(find()[0].name, "New Name");
  demo("DELETE", id);
  assert.deepEqual(find(), []);
});
test(
  "Express and MySQL integration",
  { skip: !process.env.API_URL },
  async () => {
    const url = process.env.API_URL;
    const send = (method, data, path = "") =>
      fetch(url + path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    assert.equal((await send("POST", { ...row, semester: "9" })).status, 400);
    const created = await send("POST", row);
    assert.equal(created.status, 201);
    const path = "/" + (await created.json()).id;
    const find = async () => await (await fetch(url + "?q=" + roll)).json();
    try {
      assert.equal((await send("POST", row)).status, 409);
      assert.equal((await find())[0].name, row.name);
      assert.equal(
        (await send("PUT", { ...row, name: "Updated" }, path)).status,
        204,
      );
      assert.equal((await find())[0].name, "Updated");
    } finally {
      assert.equal((await send("DELETE", undefined, path)).status, 204);
    }
    assert.deepEqual(await find(), []);
  },
);
