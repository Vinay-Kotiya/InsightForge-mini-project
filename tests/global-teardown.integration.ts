import { db } from "@/lib/db";

export default async function globalTeardown() {
  await db.$disconnect();
}
