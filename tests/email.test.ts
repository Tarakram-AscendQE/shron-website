import { describe, expect, it } from "vitest";
import { hasEmailDomain } from "@/utils/email";

describe("hasEmailDomain", () => {
  it.each(["a@b.co", "first.last+tag@mail.example.com", " test@example.com "])("accepts %s", (address) => {
    expect(hasEmailDomain(address)).toBe(true);
  });

  it.each(["", "abc", "a@b", "a@b.", "a@b.c", "@example.com", "a b@example.com"])("rejects %j", (address) => {
    expect(hasEmailDomain(address)).toBe(false);
  });
});
