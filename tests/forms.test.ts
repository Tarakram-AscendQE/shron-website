import { describe, expect, it } from "vitest";
import {
  DeliveryError,
  formDataToLines,
  MESSAGES,
  planContactDelivery,
  planSubscribeDelivery,
  postToEndpoint,
} from "@/services/forms";
import type { SiteConfig } from "@/types/config";

const base: SiteConfig = {
  siteUrl: "https://www.shronventures.com",
  email: "hello@shronventures.com",
  formEndpoint: "",
  subscribeEndpoint: "",
  subscribeField: "email",
  linkedin: "",
  preview: false,
};

function data(entries: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.append(key, value);
  return form;
}

describe("contact form delivery", () => {
  it("opens an email draft listing the filled-in fields when no service is set", () => {
    const delivery = planContactDelivery(base, data({ name: "A", role: "", message: "Hi\nthere" }), "Subject");
    expect(delivery).toEqual({
      kind: "mailto",
      href: "mailto:hello@shronventures.com?subject=Subject&body=name%3A%20A%0Amessage%3A%20Hi%0Athere",
      message: MESSAGES.mailtoForm("hello@shronventures.com"),
    });
  });

  it("posts to the form service when one is set, and says so in preview", () => {
    expect(planContactDelivery({ ...base, formEndpoint: "https://f.example" }, data({})).kind).toBe("endpoint");
    expect(planContactDelivery({ ...base, preview: true, formEndpoint: "https://f.example" }, data({}))).toEqual({
      kind: "preview",
      message: MESSAGES.previewForm,
    });
  });

  it("lists only fields with a value", () => {
    expect(formDataToLines(data({ a: "1", b: "", c: "3" }))).toBe("a: 1\nc: 3");
  });
});

describe("subscription delivery", () => {
  it("prefers the newsletter service, then the form service, then email", () => {
    const newsletter = {
      ...base,
      subscribeEndpoint: "https://n.example/add",
      subscribeField: "email_address",
      formEndpoint: "https://f.example",
    };
    expect(planSubscribeDelivery(newsletter, "a@b.c")).toMatchObject({
      kind: "newsletter",
      action: "https://n.example/add",
      field: "email_address",
    });
    expect(planSubscribeDelivery({ ...base, formEndpoint: "https://f.example" }, "a@b.c").kind).toBe("endpoint");
    expect(planSubscribeDelivery(base, "a@b.c")).toMatchObject({
      kind: "mailto",
      href: "mailto:hello@shronventures.com?subject=Please%20subscribe%20me%20to%20your%20essays&body=Please%20send%20new%20essays%20to%3A%20a%40b.c",
    });
  });
});

describe("postToEndpoint", () => {
  it("resolves when the service accepts the message", async () => {
    const fetchOk: typeof fetch = () => Promise.resolve(new Response("{}", { status: 200 }));
    await expect(postToEndpoint("https://f.example", data({ a: "1" }), fetchOk)).resolves.toBeUndefined();
  });

  it("fails with the status when the service refuses, and when it cannot be reached", async () => {
    const refused: typeof fetch = () => Promise.resolve(new Response("", { status: 422 }));
    await expect(postToEndpoint("https://f.example", data({}), refused)).rejects.toMatchObject({ status: 422 });
    const offline: typeof fetch = () => Promise.reject(new TypeError("Failed to fetch"));
    await expect(postToEndpoint("https://f.example", data({}), offline)).rejects.toBeInstanceOf(DeliveryError);
  });
});
