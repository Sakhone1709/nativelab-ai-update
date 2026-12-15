import { getRequestConfig } from "next-intl/server";

import { isLocale, routing } from "./routing";
import english from "../../messages/en.json";
import { mergeCatalog } from "./catalog";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale = isLocale(requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;

  return {
    locale,
    messages: mergeCatalog(english, (await import(`../../messages/${locale}.json`)).default),
  };
});
