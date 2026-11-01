import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const dbSource = readFileSync(resolve(import.meta.dirname, "db.ts"), "utf8");

describe("database connection initialization", () => {
  it("uses a mysql2 promise pool before creating the Drizzle client", () => {
    expect(dbSource).toContain('from "mysql2/promise"');
    expect(dbSource).toContain("mysql.createPool(process.env.DATABASE_URL)");
    expect(dbSource).toContain("_db = drizzle(_pool)");
  });
});
