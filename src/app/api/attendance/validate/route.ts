import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/attendance/validate
 * Validates registration number by attempting to fetch one day of data
 *
 * Body: { regno: string }
 * Returns: { success: boolean, valid: boolean, error?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { regno } = body;

    if (!regno || typeof regno !== "string") {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          error: "Registration number is required",
        },
        { status: 400 }
      );
    }

    // Basic format validation (adjust pattern based on your university's format)
    const regnoPattern = /^[A-Z0-9]{6,15}$/i;
    if (!regnoPattern.test(regno)) {
      return NextResponse.json({
        success: true,
        valid: false,
        error: "Invalid registration number format",
      });
    }

    // Try fetching one recent day to validate
    const universityUrl =
      "https://studentportal.universitysolutions.in/app.php?a=viewAttendanceDet&univcode=049";

    const testDate = new Date();
    testDate.setDate(testDate.getDate() - 1); // Yesterday
    const dateStr = testDate.toISOString().split("T")[0];

    try {
      const response = await fetch(universityUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          date: dateStr,
          regno: regno,
        }),
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      if (response.ok) {
        const result = await response.json();

        // If we get a valid response structure, regno is valid
        // Even if no data, a valid regno will return success status
        const isValid = result.status === "success";

        return NextResponse.json({
          success: true,
          valid: isValid,
          error: isValid
            ? undefined
            : "Registration number not found in university records",
        });
      } else {
        return NextResponse.json({
          success: true,
          valid: false,
          error: `University portal returned error: ${response.status}`,
        });
      }
    } catch (error) {
      console.error("Validation error:", error);
      return NextResponse.json({
        success: false,
        valid: false,
        error: "Unable to validate with university portal. Please try again.",
      });
    }
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        success: false,
        valid: false,
        error: error instanceof Error ? error.message : "Validation failed",
      },
      { status: 500 }
    );
  }
}
