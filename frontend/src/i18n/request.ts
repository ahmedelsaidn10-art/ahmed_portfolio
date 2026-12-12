import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import ar from "./ar.json";
import en from "./en.json";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const savedLocale = (await cookies()).get("portfolio-locale")?.value;
  const locale = savedLocale === "ar" || savedLocale === "en" ? savedLocale : requestedLocale === "ar" ? "ar" : "en";

  return { locale, messages: locale === "ar" ? ar : en, timeZone: "Africa/Cairo" };
});
