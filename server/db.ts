import { eq, sql } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql, { type Pool } from "mysql2/promise";
import { InsertUser, users, staffAccounts, adminGoogleAccounts } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: MySql2Database | null = null;
let _pool: Pool | null = null;

// Lazily create a real mysql2 promise pool before passing it to Drizzle. A raw
// DSN string can produce intermittent runtime query failures in the server,
// even though it appears to work in local one-off calls.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _pool ??= mysql.createPool(process.env.DATABASE_URL);
      _db = drizzle(_pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/** Security changes and logout atomically revoke all previously issued account sessions. */
export async function updateStaffAccountSecurity(
  id: number,
  changes: Partial<Pick<typeof staffAccounts.$inferInsert, "passwordHash" | "role" | "isActive">>,
  executor?: Pick<MySql2Database, "update">,
) {
  const db = executor ?? await getDb();
  if (!db) throw new Error("Staff account storage unavailable");
  await db.update(staffAccounts).set({
    ...changes,
    sessionVersion: sql`${staffAccounts.sessionVersion} + 1`,
  }).where(eq(staffAccounts.id, id));
}

export async function updateGoogleStaffSecurity(
  id: number,
  changes: Partial<Pick<typeof adminGoogleAccounts.$inferInsert, "role" | "isActive">>,
  executor?: Pick<MySql2Database, "update">,
) {
  const db = executor ?? await getDb();
  if (!db) throw new Error("Google staff account storage unavailable");
  await db.update(adminGoogleAccounts).set({
    ...changes,
    sessionVersion: sql`${adminGoogleAccounts.sessionVersion} + 1`,
  }).where(eq(adminGoogleAccounts.id, id));
}
