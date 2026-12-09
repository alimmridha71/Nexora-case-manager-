/** Pure policy applied after session and ownership checks. */
export function canDownloadFile(isAdmin: boolean, isShared: boolean, hasCaseAccess: boolean): boolean {
  return isAdmin || (isShared && hasCaseAccess);
}
