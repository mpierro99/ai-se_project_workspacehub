import { describe, expect, it } from "vitest";
import {
  validateBookingFormState,
  type BookingFormState,
} from "./bookingValidation";

const validForm: BookingFormState = {
  title: "Team sync",
  description: "Weekly planning",
  startsAt: "2026-12-20T10:00",
  endsAt: "2026-12-20T11:00",
};

const withChanges = (changes: Partial<BookingFormState>): BookingFormState => ({
  ...validForm,
  ...changes,
});

describe("validateBookingFormState", () => {
  it("returns no errors for a valid form", () => {
    expect(validateBookingFormState(validForm)).toEqual({});
  });

  it("allows an empty description", () => {
    expect(validateBookingFormState(withChanges({ description: "" }))).toEqual(
      {},
    );
  });

  describe("title", () => {
    it("requires a title", () => {
      expect(validateBookingFormState(withChanges({ title: "" })).title).toBe(
        "Title is required.",
      );
    });

    it("treats a whitespace-only title as missing", () => {
      expect(
        validateBookingFormState(withChanges({ title: "   " })).title,
      ).toBe("Title is required.");
    });

    it("rejects a 1-character title", () => {
      expect(validateBookingFormState(withChanges({ title: "A" })).title).toBe(
        "Title must be at least 2 characters.",
      );
    });

    it("accepts a 2-character title", () => {
      expect(
        validateBookingFormState(withChanges({ title: "AB" })).title,
      ).toBeUndefined();
    });
  });

  describe("required times", () => {
    it("requires a start time", () => {
      expect(
        validateBookingFormState(withChanges({ startsAt: "" })).startsAt,
      ).toBe("Start time is required.");
    });

    it("requires an end time", () => {
      expect(validateBookingFormState(withChanges({ endsAt: "" })).endsAt).toBe(
        "End time is required.",
      );
    });
  });

  describe("invalid dates", () => {
    it("rejects a start time that is not a valid date", () => {
      expect(
        validateBookingFormState(withChanges({ startsAt: "not-a-date" }))
          .startsAt,
      ).toBe("Start time must be a valid date.");
    });

    it("rejects an end time that is not a valid date", () => {
      expect(
        validateBookingFormState(withChanges({ endsAt: "not-a-date" })).endsAt,
      ).toBe("End time must be a valid date.");
    });
  });

  describe("end time after start time", () => {
    it("returns an endsAt error when end is before start", () => {
      expect(
        validateBookingFormState(
          withChanges({
            startsAt: "2026-12-20T11:00",
            endsAt: "2026-12-20T10:00",
          }),
        ).endsAt,
      ).toBe("End time must be after start time.");
    });

    it("returns an endsAt error when end equals start", () => {
      expect(
        validateBookingFormState(
          withChanges({
            startsAt: "2026-12-20T10:00",
            endsAt: "2026-12-20T10:00",
          }),
        ).endsAt,
      ).toBe("End time must be after start time.");
    });

    it("returns no errors when end is one minute after start", () => {
      expect(
        validateBookingFormState(
          withChanges({
            startsAt: "2026-12-20T10:00",
            endsAt: "2026-12-20T10:01",
          }),
        ),
      ).toEqual({});
    });
  });
});
