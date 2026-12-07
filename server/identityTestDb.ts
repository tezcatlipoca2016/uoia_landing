// Synthetic identity tests only. No DB connection or real identities.
import { getTableName, SQL } from "drizzle-orm";
export function identityTestDb() {
  const data: Record<string, any[]> = {};
  const locks: string[] = [];
  const tableRows = (table: any) => data[getTableName(table)] ??= [];
  function matches(expr: any, row: any): boolean {
    if (!(expr instanceof SQL)) return true;
    const chunks = expr.queryChunks;
    const column: any = chunks.find((c: any) => c?.table && c?.name);
    const param: any = chunks.find((c: any) => c?.constructor?.name === "Param");
    if (column && param) return row[column.name] === param.value;
    return chunks.filter(c => c instanceof SQL).every(c => matches(c, row));
  }
  let queue = Promise.resolve();
  const db: any = {
    select(selection?: any) {
      let table: any, condition: any, max = Infinity;
      const q: any = {
        from(t: any) { table = t; return q; }, where(c: any) { condition = c; return q; }, limit(n: number) { max = n; return q; },
        for(mode: string) { if (mode !== "update") throw new Error("Unsupported lock"); locks.push(getTableName(table)); return q; },
        orderBy() { return q; }, then(resolve: any, reject: any) {
          return Promise.resolve(tableRows(table).filter(row => matches(condition, row)).slice(0, max).map(row => selection ? Object.fromEntries(Object.entries(selection).map(([key, col]: any) => [key, row[col.name]])) : { ...row })).then(resolve, reject);
        },
      }; return q;
    },
    insert(table: any) { return { values(values: any) {
      let duplicate: any;
      const run = () => {
        const rows = tableRows(table); const primary = ["keyHash", "tokenHash", "stateHash", "principalHash", "id"].find(key => key in values)!;
        const row = rows.find(row => row[primary] === values[primary]);
        if (row && duplicate) Object.assign(row, duplicate.set);
        else if (!row) rows.push({ enabledAtMs: null, secretCiphertext: null, pendingCiphertext: null, pendingExpiresAtMs: null, ...values });
        else throw new Error("Duplicate primary key");
        return [{ affectedRows: 1 }];
      };
      const q: any = { onDuplicateKeyUpdate(value: any) { duplicate = value; return q; }, then(resolve: any, reject: any) { try { return Promise.resolve(run()).then(resolve, reject); } catch (e) { return Promise.reject(e).then(resolve, reject); } } };
      return q;
    } }; },
    update(table: any) { return { set(values: any) { return { where(condition: any) {
      for (const row of tableRows(table).filter(row => matches(condition, row))) for (const [key, value] of Object.entries(values)) row[key] = value instanceof SQL ? row[key] + 1 : value;
      return Promise.resolve([{ affectedRows: 1 }]);
    } }; } }; },
    async transaction(work: any) {
      const prior = queue; let release!: () => void; queue = new Promise<void>(resolve => { release = resolve; }); await prior;
      const before = structuredClone(data);
      try { return await work(db); } catch (error) { for (const key of Object.keys(data)) delete data[key]; Object.assign(data, before); throw error; } finally { release(); }
    },
  };
  return { db, data, locks };
}
