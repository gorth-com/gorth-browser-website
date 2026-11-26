import { parseDatabasePoolOptions } from "@gorth-com/structure/modules/database";
import "@tanstack/react-start/server-only";
import postgres from "@gorth-com/structure/cores/postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { databaseUrl } from "@/utils/environment";

function connect() {
  if (!databaseUrl) throw new Error("DATABASE_URL is not configured");
  return drizzle({
    client: postgres(
      parseDatabasePoolOptions({ connectionString: databaseUrl })
        .connectionString,
      { max: 5, prepare: false },
    ),
  });
}

const globalDatabase = globalThis as typeof globalThis & {
  websiteDatabase?: ReturnType<typeof connect>;
};

// Importing a page/config must not open a database connection.
export function getDatabase() {
  return (globalDatabase.websiteDatabase ??= connect());
}
