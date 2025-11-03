export interface AttendanceRecord {
  fsubcode: string;
  fsubname: string;
  fperiod: string;
  fnoclass: string;
  fpresent: "P" | "A";
  date: string;
}

export interface Subject {
  code: string;
  name: string;
  totalClasses: number;
  present: number;
  absent: number;
  percentage: string;
  records: AttendanceRecord[];
}

export interface ProcessedAttendanceData {
  subjects: Subject[];
  dateMap: Map<string, AttendanceRecord[]>;
  allRecords: AttendanceRecord[];
}

export interface OverallStats {
  totalClasses: number;
  totalPresent: number;
  totalAbsent: number;
  overallPercentage: string;
  subjectCount: number;
  atRiskSubjects: number;
}

export interface CalendarDayData {
  date: string;
  status: "present" | "absent" | "no-class";
  classes: number;
  records?: AttendanceRecord[];
}

export interface GroupedSubject {
  code: string;
  name: string;
  records: AttendanceRecord[];
}
