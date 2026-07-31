import { db } from "@/lib/db";

/**
 * Deletes test data while preserving Prisma migration history.
 *
 * This must only run against a dedicated test database.
 */
export async function cleanTestDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined.");
  }

  assertSafeTestDatabase(databaseUrl);

  await db.$executeRawUnsafe(`
    DO $$
    DECLARE
      table_names TEXT;
    BEGIN
      SELECT string_agg(
        format('%I.%I', schemaname, tablename),
        ', '
      )
      INTO table_names
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename <> '_prisma_migrations';

      IF table_names IS NOT NULL THEN
        EXECUTE 'TRUNCATE TABLE '
          || table_names
          || ' RESTART IDENTITY CASCADE';
      END IF;
    END
    $$;
  `);
}

function assertSafeTestDatabase(databaseUrl: string) {
  let databaseName: string;

  try {
    const parsedUrl = new URL(databaseUrl);
    databaseName = parsedUrl.pathname.replace(/^\/+/, "").toLowerCase();
  } catch {
    throw new Error("The test DATABASE_URL is invalid.");
  }

  if (!databaseName.includes("test")) {
    throw new Error(
      `Refusing to clean database "${databaseName}". ` +
        "The database name must contain 'test'.",
    );
  }
}
