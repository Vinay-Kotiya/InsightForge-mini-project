import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();

  try {
    await db.$queryRaw`SELECT 1`;

    return Response.json({
      status: "healthy",
      database: "connected",
      environment: process.env.NODE_ENV,
      responseTimeMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return Response.json(
      {
        status: "unhealthy",
        database: "disconnected",
        responseTimeMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
      },
    );
  }
}
// import { NextResponse } from "next/server";

// import { db } from "@/lib/db";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function GET() {
//   try {
//     await db.$queryRaw`SELECT 1`;

//     const historicalThemeCount = await db.historicalTheme.count();

//     return NextResponse.json(
//       {
//         success: true,
//         status: "healthy",
//         database: {
//           status: "connected",
//           historicalThemeCount,
//         },
//         timestamp: new Date().toISOString(),
//       },
//       {
//         status: 200,
//         headers: {
//           "Cache-Control": "no-store",
//         },
//       },
//     );
//   } catch (error: unknown) {
//     console.error("Database health check failed", {
//       error:
//         error instanceof Error
//           ? {
//               name: error.name,
//               message: error.message,
//             }
//           : {
//               message: "Unknown database error",
//             },
//     });

//     return NextResponse.json(
//       {
//         success: false,
//         status: "unhealthy",
//         database: {
//           status: "disconnected",
//         },
//         message: "The application could not connect to the database.",
//         timestamp: new Date().toISOString(),
//       },
//       {
//         status: 503,
//         headers: {
//           "Cache-Control": "no-store",
//         },
//       },
//     );
//   }
// }
