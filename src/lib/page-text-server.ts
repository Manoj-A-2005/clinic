import { getPageTextOverrides } from "./db";
import { fillTokens, mergePageTexts } from "./page-text";

/**
 * Returns `tx(key)`: the admin-edited text for that key (or its default), with
 * {clinic} and {logo} replaced by the current clinic name and logo text.
 */
export function getPageTextFn(settings: { clinic_name: string; logo_text: string }) {
  const merged = mergePageTexts(getPageTextOverrides());
  const vars = { clinic: settings.clinic_name, logo: settings.logo_text };
  return (key: string): string => fillTokens(merged[key] ?? "", vars);
}
