// In-memory adapter for enrollment*.backend.test.ts only. Never connects to a database.
import { getTableName, SQL } from "drizzle-orm";
import {
  applications,
  staffAccounts,
  users,
  adminGoogleAccounts,
  activityLog,
} from "../drizzle/schema";
import {
  enrollmentPackets,
  enrollmentDocuments,
  enrollmentAccessChallenges,
} from "../drizzle/enrollmentSchema";
const tables = [
  applications,
  staffAccounts,
  users,
  adminGoogleAccounts,
  activityLog,
  enrollmentPackets,
  enrollmentDocuments,
  enrollmentAccessChallenges,
];
export function enrollmentTestDb() {
  const data = Object.fromEntries(
    tables.map(table => [getTableName(table), [] as any[]])
  );
  const locks: string[] = [];
  const writes: string[] = [];
  let queue = Promise.resolve();
  function evaluate(expr: any, row: any): any {
    if (!expr) return true;
    if (expr instanceof SQL) {
      const chunks = expr.queryChunks;
      const rendered = chunks
        .map((c: any) =>
          c?.value && Array.isArray(c.value) ? c.value.join("") : "?"
        )
        .join("")
        .toLowerCase();
      if (rendered.includes(" and "))
        return chunks
          .filter((c: any) => c instanceof SQL)
          .every((c: any) => evaluate(c, row));
      const column: any = chunks.find((c: any) => c?.name && c?.table);
      const param: any = chunks.find(
        (c: any) => c?.constructor?.name === "Param"
      );
      const value = column ? row[column.name] : undefined;
      if (rendered.includes("is null"))
        return value === null || value === undefined;
      if (rendered.includes(">=")) return value >= param?.value;
      if (rendered.includes("=")) return value === param?.value;
      if (chunks.length === 3 && chunks[1] instanceof SQL)
        return evaluate(chunks[1], row);
      throw new Error(`Unsupported in-memory SQL expression: ${rendered}`);
    }
    return true;
  }
  function builder(selection?: any) {
    let table: any,
      condition: any,
      maximum = Infinity,
      ordering: any,
      lock = false;
    const query: any = {
      from(value: any) {
        table = value;
        return query;
      },
      where(value: any) {
        condition = value;
        return query;
      },
      limit(value: number) {
        maximum = value;
        return query;
      },
      orderBy(value: any) {
        ordering = value;
        return query;
      },
      for() {
        lock = true;
        return query;
      },
      then(resolve: any, reject: any) {
        try {
          const name = getTableName(table);
          if (lock) locks.push(name);
          let rows = data[name].filter(row => evaluate(condition, row));
          if (ordering) {
            const descending = ordering instanceof SQL;
            const col = descending
              ? ordering.queryChunks.find((c: any) => c?.name && c?.table)
              : ordering;
            if (col)
              rows = [...rows].sort(
                (a, b) => (a[col.name] - b[col.name]) * (descending ? -1 : 1)
              );
          }
          rows = rows
            .slice(0, maximum)
            .map(row =>
              selection
                ? Object.fromEntries(
                    Object.entries(selection).map(
                      ([key, col]: [string, any]) => [key, row[col.name]]
                    )
                  )
                : { ...row }
            );
          return Promise.resolve(rows).then(resolve, reject);
        } catch (error) {
          return Promise.reject(error).then(resolve, reject);
        }
      },
    };
    return query;
  }
  const db: any = {
    select: builder,
    insert(table: any) {
      return {
        values(values: any) {
          const name = getTableName(table);
          writes.push(`insert:${name}`);
          const defaults =
            name === "enrollment_packets"
              ? {
                  profile: null,
                  schoolLevel: null,
                  submittedAtMs: null,
                  reviewedAtMs: null,
                  reviewedBy: null,
                  reviewNote: null,
                  status: "draft",
                  revision: 0,
                }
              : name === "enrollment_access_challenges"
                ? { consumedAtMs: null, attempts: 0 }
                : {};
          for (const value of Array.isArray(values) ? values : [values])
            data[name].push({ ...defaults, ...value });
          return Promise.resolve([{ affectedRows: 1 }]);
        },
      };
    },
    update(table: any) {
      return {
        set(values: any) {
          return {
            where(condition: any) {
              const name = getTableName(table);
              writes.push(`update:${name}`);
              let affectedRows = 0;
              for (const row of data[name])
                if (evaluate(condition, row)) {
                  Object.assign(row, values);
                  affectedRows++;
                }
              return Promise.resolve([{ affectedRows }]);
            },
          };
        },
      };
    },
    delete(table: any) {
      return {
        where(condition: any) {
          const name = getTableName(table);
          writes.push(`delete:${name}`);
          data[name] = data[name].filter(row => !evaluate(condition, row));
          return Promise.resolve([{ affectedRows: 1 }]);
        },
      };
    },
    async transaction(work: any) {
      const prior = queue;
      let release!: () => void;
      queue = new Promise<void>(resolve => {
        release = resolve;
      });
      await prior;
      const backup = structuredClone(data);
      try {
        return await work(db);
      } catch (error) {
        Object.assign(data, backup);
        throw error;
      } finally {
        release();
      }
    },
  };
  return { db, data, locks, writes };
}
