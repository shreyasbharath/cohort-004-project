import { eq, and, sql, inArray } from "drizzle-orm";
import { db } from "~/db";
import { courseRatings } from "~/db/schema";

// ─── Rating Service ───
// Handles course ratings: upsert, retrieval, and summary queries.
// Uses positional parameters (project convention).

export function rateCourse(userId: number, courseId: number, rating: number): void {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error(`Rating must be an integer between 1 and 5, got ${rating}`);
  }

  const updatedAt = new Date().toISOString();

  // createdAt is intentionally omitted: its $defaultFn sets it on first insert
  // and the conflict branch leaves it untouched, so it records the first rate.
  db.insert(courseRatings)
    .values({ userId, courseId, rating, updatedAt })
    .onConflictDoUpdate({
      target: [courseRatings.userId, courseRatings.courseId],
      set: { rating, updatedAt },
    })
    .run();
}

export function getUserRating(userId: number, courseId: number): number | null {
  const row = db
    .select({ rating: courseRatings.rating })
    .from(courseRatings)
    .where(and(eq(courseRatings.userId, userId), eq(courseRatings.courseId, courseId)))
    .get();

  return row ? row.rating : null;
}

export function getCourseRatingSummary(courseId: number): { average: number; count: number } {
  const row = db
    .select({
      average: sql<number>`avg(${courseRatings.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(courseRatings)
    .where(eq(courseRatings.courseId, courseId))
    .get();

  if (!row || row.count === 0) {
    return { average: 0, count: 0 };
  }

  return { average: row.average, count: Number(row.count) };
}

export function getRatingSummariesForCourses(
  courseIds: number[]
): Map<number, { average: number; count: number }> {
  if (courseIds.length === 0) {
    return new Map();
  }

  const rows = db
    .select({
      courseId: courseRatings.courseId,
      average: sql<number>`avg(${courseRatings.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(courseRatings)
    .where(inArray(courseRatings.courseId, courseIds))
    .groupBy(courseRatings.courseId)
    .all();

  const map = new Map<number, { average: number; count: number }>();
  for (const row of rows) {
    map.set(row.courseId, { average: row.average, count: Number(row.count) });
  }
  return map;
}
