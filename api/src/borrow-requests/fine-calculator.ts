/**
 * Pure fine calculation: same inputs always give the same output, no side effects.
 * Fine is computed on the server from the stored dueDate, never from client input.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / msPerDay),
  );
  return daysLate * ratePerDay;
}
