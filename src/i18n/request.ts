import { getRequestConfig } from "next-intl/server";

// shortcut: one fixed locale; add "ka" by reading it from a cookie or a [locale] segment when Georgian copy exists.
export const locales = ["en"] as const;
export const defaultLocale = "en";

export default getRequestConfig(async () => {
  const locale = defaultLocale;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
