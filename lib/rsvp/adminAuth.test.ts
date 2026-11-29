import { describe, it, expect, afterEach, vi } from "vitest";
import { guestsCookieValue, isAuthorizedAdminRequest, isCorrectPassword, isValidGuestsCookie, GUESTS_COOKIE } from "./adminAuth";

afterEach(() => vi.unstubAllEnvs());

describe("guest-list password", () => {
  it("accepts the password (ignoring stray spaces) and nothing else", () => {
    vi.stubEnv("ADMIN_TOKEN", "sesame-123\n");
    expect(isCorrectPassword(" sesame-123 ")).toBe(true);
    expect(isCorrectPassword("sesame")).toBe(false);
  });

  it("is locked when no password is configured", () => {
    vi.stubEnv("ADMIN_TOKEN", "");
    expect(isCorrectPassword("")).toBe(false);
    expect(guestsCookieValue()).toBeNull();
    expect(isValidGuestsCookie("anything")).toBe(false);
  });

  it("remembers a signed-in browser by cookie, never storing the password", () => {
    vi.stubEnv("ADMIN_TOKEN", "sesame-123");
    const v = guestsCookieValue()!;
    expect(v).not.toContain("sesame");
    expect(isValidGuestsCookie(v)).toBe(true);
    const req = new Request("http://localhost/api/rsvps.csv", { headers: { cookie: `other=1; ${GUESTS_COOKIE}=${v}` } });
    expect(isAuthorizedAdminRequest(req)).toBe(true);
    vi.stubEnv("ADMIN_TOKEN", "changed");
    expect(isAuthorizedAdminRequest(req)).toBe(false);
  });
});
