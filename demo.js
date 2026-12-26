export default function demo(method, id, data, q) {
  const key = "roster-v1";
  let rows =
    JSON.parse(localStorage.getItem(key)) ||
    [
      "Aditi Rao",
      "Arun Kumar",
      "Diya Bose",
      "Farah Ali",
      "Kavin Raj",
      "Maya Devi",
      "Rishi Das",
    ].map((name, i) => ({
      name,
      id: i + 1,
      roll: "ST240" + (i + 1),
      department: ["CSE", "AI & ML", "ECE"][i % 3],
      email: name.toLowerCase().replace(" ", ".") + "@example.org",
      semester: (i % 3) + 3,
    }));
  if (method === "GET")
    return rows
      .filter((r) =>
        [r.roll, r.name, r.email, r.department]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  rows = rows.filter((r) => r.id !== id);
  if (data) {
    for (const k in data)
      if (!(data[k] = data[k].trim())) throw Error("Complete all fields.");
    data.roll = data.roll.toUpperCase();
    if (
      rows.some(
        (r) =>
          r.email.toLowerCase() === data.email.toLowerCase() ||
          r.roll === data.roll,
      )
    )
      throw Error("Roll number or email already exists.");
    rows.push({ ...data, id: id || Date.now() });
  }
  localStorage.setItem(key, JSON.stringify(rows));
}
