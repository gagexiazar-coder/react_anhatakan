export function getActiveCount(registrations, eventId) {
  return registrations.filter(r => r.eventId === eventId && r.status === "active").length;
}

export function getAvailableSeats(event, registrations) {
  return Math.max(0, Number(event.capacity) - getActiveCount(registrations, event.id));
}

export function canRegister(event, registrations) {
  return getAvailableSeats(event, registrations) > 0;
}
