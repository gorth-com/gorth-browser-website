import { expect, it, vi } from "vitest";
import { drizzle } from "drizzle-orm/postgres-js";

vi.mock("@tanstack/react-start/server-only", () => ({}));
vi.mock("@/utils/environment", () => ({ nodeEnv: "test" }));
const fixture = vi.hoisted(() => ({ database: {} as unknown }));
vi.mock("@/database", () => ({ getDatabase: () => fixture.database }));
import { rawDeletePlatformServiceManagement } from "@/models/platform-service";

it("takes the parameterized advisory lock exactly once before mutating, even with no rows", async () => {
  const order: string[] = [];
  const database = drizzle.mock();
  const transaction = {
    select: (fields: Parameters<typeof database.select>[0]) => ({
      from: (source: Parameters<ReturnType<typeof database.select>["from"]>[0]) => {
        const query = database.select(fields).from(source).toSQL();
        expect(query.sql).toContain("pg_advisory_xact_lock(hashtext($1))");
        expect(query.sql).toContain("(values (1)) as lock_scope(value)");
        expect(query.params).toEqual(["platform_service:local"]);
        order.push("lock");
        return Promise.resolve([]);
      },
    }),
    update: () => ({ set: () => ({ where: () => ({ returning: () => {
      order.push("update");
      return Promise.resolve([{ id: "fixture" }]);
    } }) }) }),
  };
  fixture.database = { transaction: (run: (tx: unknown) => Promise<unknown>) => run(transaction) };
  expect(await rawDeletePlatformServiceManagement("fixture")).toEqual({ id: "fixture" });
  expect(order).toEqual(["lock", "update"]);
});
