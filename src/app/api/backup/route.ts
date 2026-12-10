import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { query } from "@/lib/db";

const BACKUP_TABLES = [
  "users",
  "patients",
  "vitals",
  "encounters",
  "prescriptions",
  "audit_logs",
] as const;

function sqlEscape(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (value instanceof Date) {
    return `'${value.toISOString()}'`;
  }
  const str = String(value).replace(/'/g, "''");
  return `'${str}'`;
}

export async function GET() {
  const user = await getAuthenticatedHeaderUser(["doctor", "admin"]);
  if (!user) {
    return new NextResponse(
      "Access denied. Only Doctor or Admin accounts can download database backups.",
      { status: 403 }
    );
  }

  const now = new Date();
  const stamp = now
    .toISOString()
    .replace(/T/, "_")
    .replace(/:/g, "-")
    .slice(0, 19);
  const filename = `ozoheve_clinic_backup_${stamp}.sql`;

  const lines: string[] = [
    "-- Ozoheve Clinic and Maternity PostgreSQL Backup",
    `-- Generated: ${now.toISOString()}`,
    `-- Exported by role: ${user.role}`,
    "",
    "BEGIN;",
    "",
  ];

  for (const table of BACKUP_TABLES) {
    const { rows } = await query(`SELECT * FROM ${table} ORDER BY id ASC`);
    lines.push("-- --------------------------------------------------------");
    lines.push(`-- Data for table ${table} (${rows.length} rows)`);
    lines.push("-- --------------------------------------------------------");

    if (rows.length > 0) {
      lines.push(`TRUNCATE TABLE ${table} RESTART IDENTITY CASCADE;`);
      for (const row of rows) {
        const cols = Object.keys(row)
          .map((c) => `"${c}"`)
          .join(", ");
        const vals = Object.values(row).map(sqlEscape).join(", ");
        lines.push(`INSERT INTO ${table} (${cols}) VALUES (${vals});`);
      }
      lines.push(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1), true);`
      );
    }
    lines.push("");
  }

  lines.push("COMMIT;");
  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "application/sql; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
