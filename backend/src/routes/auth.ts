import { RequestHandler } from "express";
import fs from "fs";
import path from "path";

const usersFile = path.resolve(__dirname, "../../users.json");

function getUsers() {
  if (!fs.existsSync(usersFile)) return [];
  return JSON.parse(fs.readFileSync(usersFile, "utf-8"));
}

function saveUsers(users: any[]) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

export const handleLogin: RequestHandler = (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();
  const user = users.find((u: any) => u.email === email);

  if (!user) {
    return res.status(404).json({ error: "Account not found, please sign up first." });
  }

  // Simple check for demo
  if (user.password !== password) {
    return res.status(401).json({ error: "Invalid password." });
  }

  res.json({ success: true, user: { email: user.email, name: user.name } });
};

export const handleSignup: RequestHandler = (req, res) => {
  const { email, password, name, contactNumber } = req.body;
  
  if (!email || !password || !name || !contactNumber) {
    return res.status(400).json({ error: "All fields are required (Name, Email, Password, Contact Number)." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long." });
  }

  const users = getUsers();

  if (users.find((u: any) => u.email === email)) {
    return res.status(400).json({ error: "You already have an account, please login." });
  }

  users.push({ email, password, name, contactNumber });
  saveUsers(users);

  res.json({ success: true });
};
