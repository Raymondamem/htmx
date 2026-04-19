const express = require("express");
const path = require("path");
const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// --- MOCK DATABASE ---
let users = [
  { id: 1, name: "Alex Rivera", email: "alex@example.com", status: "Active" },
  { id: 2, name: "Sarah Chen", email: "sarah@example.com", status: "Pending" },
  {
    id: 3,
    name: "Jordan Smyth",
    email: "jordan@example.com",
    status: "Inactive",
  },
  { id: 4, name: "Maria Garcia", email: "maria@example.com", status: "Active" },
  { id: 5, name: "Kenji Sato", email: "kenji@example.com", status: "Active" },
];

// --- HTML FRAGMENT GENERATORS ---
// These are "Partial Views". They return only the HTML needed for the update.

const UserRow = (user) => `
    <tr class="user-row" id="user-${user.id}">
        <td><input type="checkbox" name="ids" value="${user.id}"></td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>
            <span style="padding: 0.25rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; 
                        background: ${user.status === "Active" ? "rgba(34, 197, 94, 0.2)" : "rgba(234, 179, 8, 0.2)"}; 
                        color: ${user.status === "Active" ? "#4ade80" : "#fbbf24"};">
                ${user.status}
            </span>
        </td>
        <td>
            <!-- 
                PATTERN: Click to Edit
                hx-get: Fetches the EDIT version of this row
                hx-target: Replace only the parent row (#user-X)
            -->
            <button class="btn" 
                    hx-get="/edit/${user.id}" 
                    hx-target="#user-${user.id}" 
                    hx-swap="outerHTML"
                    style="background: transparent; color: #38bdf8;">
                Edit
            </button>
            <button class="btn" 
                    hx-delete="/user/${user.id}" 
                    hx-target="#user-${user.id}" 
                    hx-swap="outerHTML"
                    hx-confirm="Are you sure?"
                    style="background: transparent; color: #ef4444;">
                Delete
            </button>
        </td>
    </tr>
`;

const EditUserRow = (user) => `
    <tr class="user-row editing" id="user-${user.id}">
        <td><input type="checkbox" disabled></td>
        <td><input type="text" name="name" value="${user.name}" autofocus></td>
        <td><input type="email" name="email" value="${user.email}"></td>
        <td>
            <select name="status">
                <option ${user.status === "Active" ? "selected" : ""}>Active</option>
                <option ${user.status === "Pending" ? "selected" : ""}>Pending</option>
                <option ${user.status === "Inactive" ? "selected" : ""}>Inactive</option>
            </select>
        </td>
        <td>
            <!--
                PATTERN: Inline Save
                hx-put: Sends the form data (inputs in this row) to the server
                hx-include: Closest row (automatically includes inputs within the targeting element or hx-include)
            -->
            <button class="btn btn-primary" 
                    hx-put="/save/${user.id}" 
                    hx-include="closest tr" 
                    hx-target="#user-${user.id}" 
                    hx-swap="outerHTML">
                Save
            </button>
            <button class="btn" 
                    hx-get="/user/${user.id}" 
                    hx-target="#user-${user.id}" 
                    hx-swap="outerHTML"
                    style="background: transparent; color: #94a3b8;">
                Cancel
            </button>
        </td>
    </tr>
`;

// --- ROUTES ---

// 1. Initial Load & Pagination
app.get("/users", (req, res) => {
  const page = req.query.page || 1;
  // In a real app, you'd query the DB with offset
  const rows = users.map((user) => UserRow(user)).join("");

  // Simulate server lag for the "indicator" demo
  setTimeout(() => res.send(rows), 500);
});

// 2. Search (POST because it carries data)
app.post("/search", (req, res) => {
  const searchTerm = req.body.search.toLowerCase();
  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm) ||
      u.email.toLowerCase().includes(searchTerm),
  );
  res.send(filtered.map((user) => UserRow(user)).join(""));
});

// 3. Switch to Edit Mode
app.get("/edit/:id", (req, res) => {
  const user = users.find((u) => u.id == req.params.id);
  res.send(EditUserRow(user));
});

// 4. Cancel Edit (Return normal row)
app.get("/user/:id", (req, res) => {
  const user = users.find((u) => u.id == req.params.id);
  res.send(UserRow(user));
});

// 5. Save Changes
app.put("/save/:id", (req, res) => {
  const id = req.params.id;
  const { name, email, status } = req.body;

  // Update "DB"
  users = users.map((u) => (u.id == id ? { ...u, name, email, status } : u));
  const updatedUser = users.find((u) => u.id == id);

  res.send(UserRow(updatedUser));
});

// 6. Delete User
app.delete("/user/:id", (req, res) => {
  users = users.filter((u) => u.id != req.params.id);
  res.send(""); // Returning empty string removes the element from DOM
});

app.listen(port, () => {
  console.log(`HTMX Learning Server running at http://localhost:${port}`);
});
