import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set in .env.local or environment.");
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const USERS_TO_SEED = [
  {
    username: "admin_demo",
    email: "admin@hospital.com",
    password: "admin123",
    full_name: "Clinic Administrator",
    role: "admin",
  },
  {
    username: "doctor_demo",
    email: "doctor@hospital.com",
    password: "doctor123",
    full_name: "Dr. Ozoheve Medical Officer",
    role: "doctor",
  },
  {
    username: "nurse_demo",
    email: "nurse@hospital.com",
    password: "nurse123",
    full_name: "Triage Nurse",
    role: "nurse",
  },
  {
    username: "pharm_demo",
    email: "pharmacist@hospital.com",
    password: "pharm123",
    full_name: "Chief Pharmacist",
    role: "pharmacist",
  },
  {
    username: "frontdesk_demo",
    email: "receptionist@hospital.com",
    password: "rcpt123",
    full_name: "Front Desk Officer",
    role: "receptionist",
  },
];

async function main() {
  for (const u of USERS_TO_SEED) {
    const { rows } = await pool.query(
      "SELECT id FROM users WHERE email = $1 OR username = $2 LIMIT 1",
      [u.email, u.username]
    );
    if (rows.length > 0) {
      console.log(`Skipping existing user: ${u.email}`);
      continue;
    }

    const hash = await bcrypt.hash(u.password, 10);
    await pool.query(
      "INSERT INTO users (username, email, password_hash, full_name, role, is_active) VALUES ($1, $2, $3, $4, $5, 1)",
      [u.username, u.email, hash, u.full_name, u.role]
    );
    console.log(`Created ${u.role}: ${u.email} / ${u.password}`);
  }
}

main()
  .then(async () => {
    await pool.end();
    console.log("Seed complete.");
  })
  .catch(async (err) => {
    console.error("Seed error:", err);
    await pool.end();
    process.exit(1);
  });
