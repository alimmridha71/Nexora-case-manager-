/** Pure validation of requested appointment slots; no confirmed reservation is created. */
export function getBookingTimeZone(): string {
  return process.env.BOOKING_TIME_ZONE || 'UTC';
}

export function validateBookingSlot(date: string, time: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

