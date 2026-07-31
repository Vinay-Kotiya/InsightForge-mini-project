import { NextResponse } from "next/server";

import { ReportCreationError } from "@/lib/review/errors";
import { createReportSchema } from "@/lib/review/schemas";
import { createReviewedReport } from "@/services/report.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    datasetId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { datasetId } = await context.params;

  try {
    const body = await request.json();

    const validation = createReportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid report title.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const report = await createReviewedReport({
      datasetId,
      title: validation.data.title,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Reviewed report created successfully.",
        data: {
          report,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (error instanceof ReportCreationError) {
      console.error("Report creation conflict:", {
        datasetId,
        message: error.message,
      });

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 409 },
      );
    }

    console.error("Reviewed report creation failed:", {
      datasetId,
      error,
    });

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create the reviewed report.",
      },
      { status: 500 },
    );
  }
}

// import { NextResponse } from "next/server";

// import { ReportCreationError } from "@/lib/review/errors";
// import { createReportSchema } from "@/lib/review/schemas";
// import { createReviewedReport } from "@/services/report.service";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// type RouteContext = {
//   params: Promise<{
//     datasetId: string;
//   }>;
// };

// export async function POST(request: Request, context: RouteContext) {
//   try {
//     const { datasetId } = await context.params;
//     const body = await request.json();

//     const validation = createReportSchema.safeParse(body);

//     if (!validation.success) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid report title.",
//           errors: validation.error.flatten().fieldErrors,
//         },
//         { status: 400 },
//       );
//     }

//     const report = await createReviewedReport({
//       datasetId,
//       title: validation.data.title,
//     });

//     return NextResponse.json(
//       {
//         success: true,
//         message: "Reviewed report created successfully.",
//         data: {
//           report,
//         },
//       },
//       { status: 201 },
//     );
//   } catch (error: unknown) {
//     if (error instanceof ReportCreationError) {
//       console.error("Report creation conflict:", {
//         name: error.name,
//         message: error.message,
//         datasetId: (await context.params).datasetId,
//       });

//       return NextResponse.json(
//         {
//           success: false,
//           message: error.message,
//         },
//         { status: 409 },
//       );
//     }

//     console.error("Reviewed report creation failed:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Unable to create the reviewed report.",
//       },
//       { status: 500 },
//     );
//     //   if (error instanceof ReportCreationError) {
//     //     return NextResponse.json(
//     //       {
//     //         success: false,
//     //         message: error.message,
//     //       },
//     //       { status: 409 },
//     //     );
//     //   }

//     //   console.error("Reviewed report creation failed", error);

//     //   return NextResponse.json(
//     //     {
//     //       success: false,
//     //       message: "Unable to create the reviewed report.",
//     //     },
//     //     { status: 500 },
//     //   );
//   }
// }
