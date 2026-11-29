import { expect, test } from "vitest";
import { formatPrice } from "./format";

test("formats whole lari without decimals", () => {
  expect(formatPrice(124900)).toBe("₾1,249");
});

test("keeps tetri when present", () => {
  expect(formatPrice(124950)).toBe("₾1,249.50");
  expect(formatPrice(5)).toBe("₾0.05");
});
