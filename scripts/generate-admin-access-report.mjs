import fs from "node:fs/promises";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const [staffAdmins] = await connection.execute(`
  SELECT id, name, email, staffRole, isActive, lastLoginAt, createdAt
  FROM staff_accounts
  WHERE staffRole = 'admin' AND isActive = 1
  ORDER BY email ASC
`);

let googleAdmins = [];
try {
  const [rows] = await connection.execute(`
    SELECT id, name, email, googleAdminRole AS role, isActive, lastLoginAt, createdAt
    FROM admin_google_accounts
    WHERE googleAdminRole = 'admin' AND isActive = 1
    ORDER BY email ASC
  `);
  googleAdmins = rows;
} catch (error) {
  if (error?.code !== "ER_NO_SUCH_TABLE") throw error;
}

await connection.end();

const people = new Map();
const addRecord = (record, accessMethod) => {
  const email = record.email.trim().toLowerCase();
  const existing = people.get(email) ?? {
    name: record.name,
    email: record.email,
    accessMethods: [],
    lastLoginAt: null,
    createdAt: null,
  };

  existing.name ||= record.name;
  existing.accessMethods.push(accessMethod);
  if (record.lastLoginAt && (!existing.lastLoginAt || new Date(record.lastLoginAt) > new Date(existing.lastLoginAt))) {
    existing.lastLoginAt = record.lastLoginAt;
  }
  if (record.createdAt && (!existing.createdAt || new Date(record.createdAt) < new Date(existing.createdAt))) {
    existing.createdAt = record.createdAt;
  }
  people.set(email, existing);
};

staffAdmins.forEach((record) => addRecord(record, "Staff email/password"));
googleAdmins.forEach((record) => addRecord(record, "Google sign-in whitelist"));

const formatDate = (value) => (value ? new Date(value).toISOString().replace("T", " ").replace(".000Z", " UTC") : "Never");
const rows = [...people.values()].sort((a, b) => a.email.localeCompare(b.email));
const reviewFlags = rows
  .filter((person) => /@gmal\.com$/i.test(person.email))
  .map((person) => `- **Confirm this email address:** \`${person.email}\` is an active administrator record and may be a misspelling of a Gmail address.`);

const markdown = `# Universal One International Academy — Admin Access Report

**Generated:** ${new Date().toISOString().replace("T", " ").replace(".000Z", " UTC")}  
**Scope:** Active staff email/password administrators and active Google-sign-in administrators. Password hashes, tokens, and other credentials are intentionally excluded.

## Summary

| Metric | Count |
|---|---:|
| Unique active people with administrator access | ${rows.length} |
| Active staff email/password administrator records | ${staffAdmins.length} |
| Active Google-sign-in administrator records | ${googleAdmins.length} |

## Active Administrators

| Name | Email | Access path | Most recent login | Account created |
|---|---|---|---|---|
${rows.map((person) => `| ${person.name || "—"} | ${person.email} | ${person.accessMethods.join(" + ")} | ${formatDate(person.lastLoginAt)} | ${formatDate(person.createdAt)} |`).join("\n") || "| — | — | No active administrator accounts found | — | — |"}

## Interpretation

An entry in this report has full administrator access to the UOIA administrative dashboard. The report consolidates access methods by email address, so a person who can sign in using both a staff password and Google appears once with both methods listed.

${reviewFlags.length ? `## Review Flag\n\n${reviewFlags.join("\n")}\n\n` : ""}> **Security note:** Review this list whenever staffing changes. Deactivate access promptly when an administrator no longer needs it, and do not share account passwords or recovery links.
`;

await fs.writeFile("/home/ubuntu/admin-access-report.md", markdown, "utf8");
console.log(`Wrote report for ${rows.length} unique active administrator(s).`);
