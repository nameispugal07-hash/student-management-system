import express from "express";
import mysql from "mysql2/promise";
const db = mysql.createPool(process.env.DATABASE_URL);
await db.query(`CREATE TABLE IF NOT EXISTS students(
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 roll VARCHAR(24) UNIQUE NOT NULL,
 name VARCHAR(80) NOT NULL,
 email VARCHAR(150) UNIQUE NOT NULL,
 department VARCHAR(50) NOT NULL,
 semester TINYINT NOT NULL CHECK(semester BETWEEN 1 AND 8)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
const app = express();
app.use(express.json({ limit: "10kb" }), express.static("public"));
const path = "/api/students";
app.get(path, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const [rows] = await db.execute(
    "SELECT * FROM students WHERE LOCATE(?, CONCAT_WS(' ',roll,name,email,department))>0 ORDER BY name,id",
    [q],
  );
  res.json(rows);
});
function validate(req, res, next) {
  const fields = ["roll", "name", "email", "department", "semester"];
  const [roll, name, email, department, semester] = fields.map((k) =>
    typeof req.body?.[k] === "string" ? req.body[k].trim() : "",
  );
  if (
    !/^[a-z0-9-]{1,24}$/i.test(roll) ||
    !name ||
    name.length > 80 ||
    !/^\S+@[^@\s]+\.[^@\s]+$/.test(email) ||
    email.length > 150 ||
    !department ||
    department.length > 50 ||
    !/^[1-8]$/.test(semester)
  )
    return res
      .status(400)
      .json({
        error:
          "Check all fields. Use letters, digits or hyphens for roll numbers.",
      });
  req.student = [roll.toUpperCase(), name, email, department, Number(semester)];
  next();
}
app.post(path, validate, async (req, res) => {
  const [r] = await db.execute(
    "INSERT INTO students(roll,name,email,department,semester) VALUES(?,?,?,?,?)",
    req.student,
  );
  res.status(201).json({ id: r.insertId });
});
app.param("id", (req, res, next, id) =>
  /^\d{1,10}$/.test(id) ? next() : res.sendStatus(400),
);
function finish(res, r) {
  if (!r.affectedRows)
    return res.status(404).json({ error: "Student no longer exists." });
  res.sendStatus(204);
}
app.put(path + "/:id", validate, async (req, res) => {
  const [r] = await db.execute(
    "UPDATE students SET roll=?,name=?,email=?,department=?,semester=? WHERE id=?",
    [...req.student, req.params.id],
  );
  finish(res, r);
});
app.delete(path + "/:id", async (req, res) => {
  const [r] = await db.execute("DELETE FROM students WHERE id=?", [
    req.params.id,
  ]);
  finish(res, r);
});
app.use((err, req, res, next) => {
  if (err.code === "ER_DUP_ENTRY")
    return res
      .status(409)
      .json({ error: "Roll number or email already exists." });
  if (err.status === 400)
    return res.status(400).json({ error: "Invalid JSON" });
  console.error(err.code);
  res.status(500).json({ error: "Database unavailable. Please retry." });
});
app.listen(process.env.PORT || 3000, process.env.HOST || "127.0.0.1");
