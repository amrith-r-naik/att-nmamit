import {
  format,
  parseISO,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import type {
  AttendanceRecord,
  ProcessedAttendanceData,
  CalendarDayData,
  OverallStats,
} from "@/types/attendance";

export const processAttendanceData = (
  data: AttendanceRecord[]
): ProcessedAttendanceData => {
  const subjectMap = new Map<
    string,
    {
      code: string;
      name: string;
      totalClasses: number;
      present: number;
      absent: number;
      records: AttendanceRecord[];
    }
  >();

  const dateMap = new Map<string, AttendanceRecord[]>();

  data.forEach((record) => {
    const subjectKey = record.fsubcode;

    if (!subjectMap.has(subjectKey)) {
      subjectMap.set(subjectKey, {
        code: record.fsubcode,
        name: record.fsubname,
        totalClasses: 0,
        present: 0,
        absent: 0,
        records: [],
      });
    }

    const subject = subjectMap.get(subjectKey)!;
    const classes = parseInt(record.fnoclass) || 0;
    subject.totalClasses += classes;

    if (record.fpresent === "P") {
      subject.present += classes;
    } else if (record.fpresent === "A") {
      subject.absent += classes;
    }

    subject.records.push(record);

    if (!dateMap.has(record.date)) {
      dateMap.set(record.date, []);
    }
    dateMap.get(record.date)!.push(record);
  });

  const subjects = Array.from(subjectMap.values()).map((subject) => ({
    ...subject,
    percentage:
      subject.totalClasses > 0
        ? ((subject.present / subject.totalClasses) * 100).toFixed(1)
        : "0",
  }));

  return {
    subjects,
    dateMap,
    allRecords: data,
  };
};

export const getSubjectCalendarData = (
  subjectRecords: AttendanceRecord[],
  startDate: string,
  endDate: string
): CalendarDayData[] => {
  const days = eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  });

  return days.map((day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    const dayRecords = subjectRecords.filter((r) => r.date === dateStr);

    if (dayRecords.length === 0) {
      return { date: dateStr, status: "no-class" as const, classes: 0 };
    }

    const hasAbsent = dayRecords.some((r) => r.fpresent === "A");
    const totalClasses = dayRecords.reduce(
      (sum, r) => sum + parseInt(r.fnoclass || "0"),
      0
    );

    return {
      date: dateStr,
      status: hasAbsent ? ("absent" as const) : ("present" as const),
      classes: totalClasses,
      records: dayRecords,
    };
  });
};

export const getMonthlyCalendar = (
  subjectRecords: AttendanceRecord[],
  year: number,
  month: number
): CalendarDayData[] => {
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(new Date(year, month - 1));

  return getSubjectCalendarData(
    subjectRecords,
    format(start, "yyyy-MM-dd"),
    format(end, "yyyy-MM-dd")
  );
};

export const getOverallStats = (
  subjects: ProcessedAttendanceData["subjects"]
): OverallStats => {
  const totalClasses = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const totalPresent = subjects.reduce((sum, s) => sum + s.present, 0);
  const totalAbsent = subjects.reduce((sum, s) => sum + s.absent, 0);

  return {
    totalClasses,
    totalPresent,
    totalAbsent,
    overallPercentage:
      totalClasses > 0 ? ((totalPresent / totalClasses) * 100).toFixed(1) : "0",
    subjectCount: subjects.length,
    atRiskSubjects: subjects.filter((s) => parseFloat(s.percentage) < 75)
      .length,
  };
};
