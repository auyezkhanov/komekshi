// Kept apart from lib/photos.ts (which imports the database client) so client
// components can build photo URLs without pulling `pg` into the browser bundle.
export function photoUrl(id: string): string {
  return `/photos/${id}`;
}
