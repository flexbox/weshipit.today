/**
 * Link to the directory filtered by one type. Built from a fixed path, never
 * from the current URL, so other params do not pile up.
 */
export function typeFilterHref(typeName: string) {
  return `/react-native-tools?type=${encodeURIComponent(typeName)}`;
}
