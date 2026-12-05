import { expect, it } from "vitest";
import { authSettings } from "./auth-settings";

it("validates email addresses and requires passwords for login and signup", () => {
  expect(
    authSettings.forgot.schema.safeParse({ email: "broken" }).success,
  ).toBe(false);
  expect(
    authSettings.forgot.schema.parse({
      email: "name@example.com",
      password: "ignored",
    }),
  ).toEqual({ email: "name@example.com" });
  expect(
    authSettings.login.schema.safeParse({ email: "name@example.com" }).success,
  ).toBe(false);
  expect(
    authSettings.signup.schema.safeParse({
      email: "name@example.com",
      password: "short",
    }).success,
  ).toBe(false);
  expect(
    authSettings.signup.schema.safeParse({
      email: "name@example.com",
      password: "example longer password",
    }).success,
  ).toBe(true);
});
