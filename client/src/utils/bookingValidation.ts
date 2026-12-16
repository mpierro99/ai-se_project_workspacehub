export interface BookingFormState {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
}

export type BookingFormErrors = Partial<Record<keyof BookingFormState, string>>;

export const validateBookingFormState = (
  form: BookingFormState,
): BookingFormErrors => {
  const errors: BookingFormErrors = {};
  const title = form.title.trim();

  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length < 2) {
    errors.title = "Title must be at least 2 characters.";
  }

  const startsAt = new Date(form.startsAt);
  const endsAt = new Date(form.endsAt);

  if (!form.startsAt) {
    errors.startsAt = "Start time is required.";
  } else if (Number.isNaN(startsAt.getTime())) {
    errors.startsAt = "Start time must be a valid date.";
  }

  if (!form.endsAt) {
    errors.endsAt = "End time is required.";
  } else if (Number.isNaN(endsAt.getTime())) {
    errors.endsAt = "End time must be a valid date.";
  }

  if (
    !errors.startsAt &&
    !errors.endsAt &&
    endsAt.getTime() <= startsAt.getTime()
  ) {
    errors.endsAt = "End time must be after start time.";
  }

  return errors;
};
