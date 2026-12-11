import {
  courseName,
  matches,
  type Announcement,
  type LostFoundItem,
  type Resource,
  type Student,
} from "./data";

/** One matcher per module so the global search and the overview counts agree. */

export const matchItem = (q: string, i: LostFoundItem) =>
  matches(q, i.title, i.kind, i.category, i.location, i.description, i.contact);

export const matchAnnouncement = (q: string, a: Announcement) =>
  matches(q, a.title, a.body, a.category, a.source, a.priority);

export const matchStudent = (q: string, s: Student) =>
  matches(
    q,
    s.name,
    s.program,
    s.mode,
    s.note,
    ...s.slots,
    ...s.courses,
    ...s.courses.map(courseName),
  );

export const matchResource = (q: string, r: Resource) =>
  matches(q, r.title, r.course, courseName(r.course), r.type, r.uploader);
