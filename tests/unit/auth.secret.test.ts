import { afterEach, describe, expect, it } from "vitest";
import { getAuthSecret, usesSecureAuthCookies } from "@/libs/auth/secret";

const original = {
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  AUTH_SECRET: process.env.AUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  VERCEL: process.env.VERCEL,
};

afterEach(() => {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("secret et cookies NextAuth", () => {
  it("préfère NEXTAUTH_SECRET puis AUTH_SECRET", () => {
    process.env.NEXTAUTH_SECRET = "next-secret";
    process.env.AUTH_SECRET = "auth-secret";
    expect(getAuthSecret()).toBe("next-secret");

    delete process.env.NEXTAUTH_SECRET;
    expect(getAuthSecret()).toBe("auth-secret");
  });

  it("détecte les cookies sécurisés comme NextAuth", () => {
    process.env.NEXTAUTH_URL = "http://localhost:3000";
    expect(usesSecureAuthCookies()).toBe(false);

    process.env.NEXTAUTH_URL = "https://example.com";
    expect(usesSecureAuthCookies()).toBe(true);

    process.env.NEXTAUTH_URL = "localhost:3000";
    expect(usesSecureAuthCookies()).toBe(true);

    process.env.NEXTAUTH_URL = '"localhost:3000"';
    expect(usesSecureAuthCookies()).toBe(true);
  });
});
