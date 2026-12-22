import { afterEach, describe, expect, it, vi } from "vitest";
import { readConfig } from "@/config/env";

describe("readConfig", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("works with no settings at all", () => {
    expect(readConfig({})).toEqual({
      siteUrl: "https://www.shronventures.com",
      email: "hello@shronventures.com",
      formEndpoint: "",
      subscribeEndpoint: "",
      subscribeField: "email",
      linkedin: "https://www.linkedin.com/in/mmronanki/",
      preview: false,
    });
  });

  it("reads the settings, trimming and dropping a trailing slash", () => {
    const config = readConfig({
      VITE_SITE_URL: "https://preview.example.com/ ",
      VITE_FORM_ENDPOINT: "https://formspree.io/f/abc",
      VITE_LINKEDIN_URL: "",
      VITE_PREVIEW: "true",
    });
    expect(config.siteUrl).toBe("https://preview.example.com");
    expect(config.formEndpoint).toBe("https://formspree.io/f/abc");
    expect(config.linkedin).toBe("");
    expect(config.preview).toBe(true);
  });

  it("ignores an address that is not a web address, with a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(readConfig({ VITE_FORM_ENDPOINT: "javascript:alert(1)" }).formEndpoint).toBe("");
    expect(warn).toHaveBeenCalledOnce();
  });
});
