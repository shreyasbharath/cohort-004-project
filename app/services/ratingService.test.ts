import { describe, it, expect, beforeEach, vi } from "vitest";
import { createTestDb, seedBaseData } from "~/test/setup";
import * as schema from "~/db/schema";

let testDb: ReturnType<typeof createTestDb>;
let base: ReturnType<typeof seedBaseData>;

vi.mock("~/db", () => ({
  get db() {
    return testDb;
  },
}));

// Import after mock so the module picks up our test db
import {
  rateCourse,
  getUserRating,
  getCourseRatingSummary,
  getRatingSummariesForCourses,
} from "./ratingService";

describe("ratingService", () => {
  beforeEach(() => {
    testDb = createTestDb();
    base = seedBaseData(testDb);
  });

  describe("rateCourse", () => {
    it("inserts a rating for a user and course", () => {
      rateCourse(base.user.id, base.course.id, 4);
      const rating = getUserRating(base.user.id, base.course.id);
      expect(rating).toBe(4);
    });

    it("re-rating keeps count at 1 and updates the value", () => {
      rateCourse(base.user.id, base.course.id, 3);
      rateCourse(base.user.id, base.course.id, 5);

      const rating = getUserRating(base.user.id, base.course.id);
      expect(rating).toBe(5);

      const summary = getCourseRatingSummary(base.course.id);
      expect(summary.count).toBe(1);
    });

    it("preserves createdAt and advances updatedAt on re-rate", () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
        rateCourse(base.user.id, base.course.id, 2);

        const row1 = testDb.select().from(schema.courseRatings).all();
        const createdAt1 = row1[0].createdAt;
        const updatedAt1 = row1[0].updatedAt;

        // Advance the clock so the re-rate writes a distinct updatedAt.
        vi.setSystemTime(new Date("2026-01-01T00:00:05.000Z"));
        rateCourse(base.user.id, base.course.id, 4);

        const row2 = testDb.select().from(schema.courseRatings).all();

        expect(row2).toHaveLength(1);
        expect(row2[0].rating).toBe(4);
        // updatedAt advances on re-rate; createdAt is preserved.
        expect(row2[0].updatedAt).not.toBe(updatedAt1);
        expect(row2[0].createdAt).toBe(createdAt1);
      } finally {
        vi.useRealTimers();
      }
    });

    it("throws for rating below 1 (out of range: 0)", () => {
      expect(() => rateCourse(base.user.id, base.course.id, 0)).toThrow();
    });

    it("throws for rating above 5 (out of range: 6)", () => {
      expect(() => rateCourse(base.user.id, base.course.id, 6)).toThrow();
    });
  });

  describe("getUserRating", () => {
    it("returns the rating value when a rating exists", () => {
      rateCourse(base.user.id, base.course.id, 3);
      expect(getUserRating(base.user.id, base.course.id)).toBe(3);
    });

    it("returns null when no rating exists", () => {
      expect(getUserRating(base.user.id, base.course.id)).toBeNull();
    });
  });

  describe("getCourseRatingSummary", () => {
    it("returns correct average and count for a course with ratings", () => {
      // Add a second user
      const user2 = testDb
        .insert(schema.users)
        .values({
          name: "User Two",
          email: "user2@example.com",
          role: schema.UserRole.Student,
        })
        .returning()
        .get();

      rateCourse(base.user.id, base.course.id, 4);
      rateCourse(user2.id, base.course.id, 2);

      const summary = getCourseRatingSummary(base.course.id);
      expect(summary.count).toBe(2);
      expect(summary.average).toBeCloseTo(3.0);
    });

    it("returns { average: 0, count: 0 } when no ratings exist", () => {
      const summary = getCourseRatingSummary(base.course.id);
      expect(summary.average).toBe(0);
      expect(summary.count).toBe(0);
    });
  });

  describe("getRatingSummariesForCourses", () => {
    it("returns a Map with correct entries for multiple courses", () => {
      const course2 = testDb
        .insert(schema.courses)
        .values({
          title: "Course Two",
          slug: "course-two",
          description: "Second course",
          instructorId: base.instructor.id,
          categoryId: base.category.id,
          status: schema.CourseStatus.Published,
        })
        .returning()
        .get();

      const user2 = testDb
        .insert(schema.users)
        .values({
          name: "User Two",
          email: "user2@example.com",
          role: schema.UserRole.Student,
        })
        .returning()
        .get();

      rateCourse(base.user.id, base.course.id, 5);
      rateCourse(user2.id, base.course.id, 3);
      rateCourse(base.user.id, course2.id, 2);

      const map = getRatingSummariesForCourses([base.course.id, course2.id]);

      expect(map.size).toBe(2);

      const summary1 = map.get(base.course.id)!;
      expect(summary1.count).toBe(2);
      expect(summary1.average).toBeCloseTo(4.0);

      const summary2 = map.get(course2.id)!;
      expect(summary2.count).toBe(1);
      expect(summary2.average).toBeCloseTo(2.0);
    });

    it("omits courses with no ratings from the returned Map", () => {
      const course2 = testDb
        .insert(schema.courses)
        .values({
          title: "Course Two",
          slug: "course-two",
          description: "Second course",
          instructorId: base.instructor.id,
          categoryId: base.category.id,
          status: schema.CourseStatus.Published,
        })
        .returning()
        .get();

      rateCourse(base.user.id, base.course.id, 4);
      // course2 has no ratings

      const map = getRatingSummariesForCourses([base.course.id, course2.id]);

      expect(map.has(base.course.id)).toBe(true);
      expect(map.has(course2.id)).toBe(false);
    });

    it("returns an empty Map for empty input without querying", () => {
      const map = getRatingSummariesForCourses([]);
      expect(map).toBeInstanceOf(Map);
      expect(map.size).toBe(0);
    });
  });
});
