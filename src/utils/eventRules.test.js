import { describe, expect, it } from "vitest";
import { canRegister, getActiveCount, getAvailableSeats } from "./eventRules";

const event = { id: "a1", capacity: 10 };
const registrations = [
  { eventId: "a1", status: "active" },
  { eventId: "a1", status: "active" },
  { eventId: "a1", status: "cancelled" }
];

describe("Միջոցառման տեղերի հաշվարկ", () => {
  it("հաշվում է միայն ակտիվ գրանցումները", () => {
    expect(getActiveCount(registrations, "a1")).toBe(2);
  });
  it("10 տեղից 8 զբաղված լինելու դեպքում ցույց է տալիս 2 ազատ տեղ", () => {
    const full = Array.from({ length: 8 }, () => ({ eventId: "a1", status: "active" }));
    expect(getAvailableSeats(event, full)).toBe(2);
  });
  it("մերժում է գրանցումը, երբ տեղերը վերջացել են", () => {
    const full = Array.from({ length: 10 }, () => ({ eventId: "a1", status: "active" }));
    expect(canRegister(event, full)).toBe(false);
  });
});
