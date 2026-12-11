/**
 * Whether `pathname` is one of `prefixes` or below one of them, matched on whole segments:
 * `/orgs` matches `/orgs` and `/orgs/abc`, not `/orgsx`. Apps use it to define their logged-in
 * area once, for both their middleware and `ThemeProvider`'s `appPaths`.
 *
 * @param {string} pathname
 * @param {string[]} prefixes
 * @returns {boolean}
 */
export function isUnderPath(pathname, prefixes) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
