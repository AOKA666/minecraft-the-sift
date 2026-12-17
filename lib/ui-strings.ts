// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Chrome
  skipToContent: "Skip to content",
  navSectionsLabel: "Site sections",
  drawerLabel: "Site menu",
  menuOpen: "Menu",
  menuClose: "Close",
  checkedStamp: "Checked",
  footerNavLabel: "Footer",
  footerLegal: "© {year} Minecraft the Sift. An unofficial fan reference.",

  // Sift lookup tool (home)
  toolSearchLabel: "Search the Sift",
  toolPlaceholderOverview: "portal, blub, soul blocks…",
  toolButtonOverview: "Check the Sift",
  toolButtonWorking: "Checking…",
  toolButtonMobs: "Search the mob list",
  toolButtonItems: "Search the item table",
  toolSearchLabelMobs: "Find a mob",
  toolSearchLabelItems: "Find an item",
  toolPlaceholderMobs: "blub…",
  toolPlaceholderItems: "pink vegetation, soul blocks…",
  toolStatusLabel: "Status",
  toolStatusAll: "All",
  toolResultHeadingOverview: "Matching records",
  toolResultHeadingMobs: "Matching mobs",
  toolResultHeadingItems: "Matching items",
  toolMatches: "Matches",
  toolLastChecked: "Last checked",
  pageLastUpdated: "Page last updated",
  toolEmptyLead: "No record matches that search.",
  toolEmptyDetail: "Try a shorter term, like “portal”, “blub” or “items”.",
  toolErrorLong: "Keep the search under 60 characters.",
  toolPrivacy: "Nothing you type is uploaded.",
  toolSourceLink: "Source",
  toolStatusWorking: "Confirmed",
  toolStatusUnconfirmed: "Community-only",
  toolStatusExpired: "Expired",
  closingCheckAgain: "Check the Sift again",
  closingSearchSift: "Search the Sift lookup",
  closingMobsLookup: "Look up a mob fact in the Sift lookup",
  closingItemsLookup: "Look up an item fact in the Sift lookup",
  closingDimensionLookup: "Check the dimension record in the Sift lookup",
  closingFindMob: "Find another mob",
  closingFindItem: "Find another item",
  closingCheckChangelog: "Check the changelog again",
  toolPageCta: "Try the Sift lookup",
  closingPortalWait: "Check the mob list while you wait",
  closingLegalContact: "Questions about this policy? Contact the team.",
  faqHeading: "Questions about the Sift",
  contactFormTitle: "Write to us",
  sieveTitle: "The sieve: filled holes are confirmed facts, outlined holes are community reports",
  toolShowing: "Showing {shown} of {total}",

  // Contact form
  contactEmailLabel: "Your email",
  contactMessageLabel: "Your message",
  contactEmailPlaceholder: "you@example.com",
  contactMessagePlaceholder: "The page, the value you saw and the value you expected…",
  contactSubmit: "Send message",
  contactWorking: "Sending…",
  contactDone: "Message stored. Thank you — we read every report.",
  contactFail: "The message could not be stored. Please try again.",
  contactNeedEmail: "Enter an email address so we can reply.",
  contactNeedMessage: "Write your message first (at least 10 characters).",
  contactNameLabel: "Your name",
  contactNamePlaceholder: "Steve",
  contactNeedName: "Add your name so we know who is writing.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
