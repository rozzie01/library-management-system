const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Fine for a late return: ratePerDay for every day (or part of a day) after the due date.
 * Pure function: same inputs always give the same answer, and it touches no database.
 */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay = 10): number {
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY),
  );
  return daysLate * ratePerDay;
}
