import { describe, expect, it } from "bun:test";
import { ADMIN_EMAIL, isAdminEmail } from "../src/lib/admin-access";

describe("portfolio admin identity", () => {
  it("allows only the verified owner address", () => {
    expect(ADMIN_EMAIL).toBe("piyush@consumableai.com");
    expect(isAdminEmail("piyush@consumableai.com")).toBe(true);
    expect(isAdminEmail("other@example.com")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it("treats email casing and surrounding spaces consistently", () => {
    expect(isAdminEmail("  PIYUSH@CONSUMABLEAI.COM  ")).toBe(true);
  });
});