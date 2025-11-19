import { NextRequest, NextResponse } from "next/server";

interface AttendanceRecord {
  fsubcode: string;
  fsubname: string;
  fperiod: string;
  fnoclass: string;
  fpresent: "P" | "A";
  date: string;
}

interface UniversityResponse {
  status: string;
  data?: AttendanceRecord[];
}

/**
 * POST /api/attendance/fetch
 * Fetches complete attendance data for a given registration number
 *
 * Body: { regno: string, startDate?: string, incrementalSync?: boolean, lastSyncTime?: string }
 * Returns: { success: boolean, data: AttendanceRecord[], error?: string, lastSyncTime: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { regno, startDate, incrementalSync, lastSyncTime } = body;

    // Validate regno
    if (!regno || typeof regno !== "string") {
      return NextResponse.json(
        { success: false, error: "Registration number is required" },
        { status: 400 }
      );
    }

    // Determine date range based on sync type
    let start: Date;
    if (incrementalSync && lastSyncTime) {
      // For incremental sync, fetch from last sync date to today
      start = new Date(lastSyncTime);
      // Start from the day after last sync to avoid duplicates
      start.setDate(start.getDate() + 1);
      console.log(
        `Incremental sync from last sync date: ${
          start.toISOString().split("T")[0]
        }`
      );
    } else {
      // Full sync: start from academic year beginning or custom startDate
      start = startDate ? new Date(startDate) : new Date("2025-08-01");
      console.log(
        `Full sync from start date: ${start.toISOString().split("T")[0]}`
      );
    }

    const end = new Date(); // Today

    const universityUrl =
      "https://studentportal.universitysolutions.in/app.php?a=viewAttendanceDet&univcode=049";

    const allAttendanceData: AttendanceRecord[] = [];
    const errors: string[] = [];

    console.log(
      `Fetching attendance for ${regno} from ${
        start.toISOString().split("T")[0]
      } to ${end.toISOString().split("T")[0]}`
    );

    // Iterate through each day
    const currentDate = new Date(start);
    while (currentDate <= end) {
      const dateStr = currentDate.toISOString().split("T")[0]; // YYYY-MM-DD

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
        });

        if (response.ok) {
          const result: UniversityResponse = await response.json();

          if (
            result.status === "success" &&
            result.data &&
            result.data.length > 0
          ) {
            // Add date to each record and append to collection
            const recordsWithDate = result.data.map((record) => ({
              ...record,
              date: dateStr,
            }));
            allAttendanceData.push(...recordsWithDate);
            console.log(`✓ ${dateStr}: Found ${result.data.length} records`);
          }
        } else {
          errors.push(`${dateStr}: HTTP ${response.status}`);
          console.error(`✗ ${dateStr}: Error (Status ${response.status})`);
        }
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "Unknown error";
        errors.push(`${dateStr}: ${errorMsg}`);
        console.error(`✗ ${dateStr}: Exception - ${errorMsg}`);
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Return response
    const currentSyncTime = new Date().toISOString();

    console.log(`\nTotal records collected: ${allAttendanceData.length}`);
    if (errors.length > 0) {
      console.log(`Errors encountered: ${errors.length}`);
    }

    return NextResponse.json({
      success: true,
      data: allAttendanceData,
      lastSyncTime: currentSyncTime,
      stats: {
        totalRecords: allAttendanceData.length,
        dateRange: {
          start: start.toISOString().split("T")[0],
          end: end.toISOString().split("T")[0],
        },
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch attendance data",
      },
      { status: 500 }
    );
  }
}
