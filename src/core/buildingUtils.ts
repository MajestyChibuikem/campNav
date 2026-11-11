export const ROOM_PREFIX_TO_BUILDING: Record<string, string> = {
  CS: 'cs-faculty',
  AD: 'admin-block',
  LW: 'law-faculty',
  AR: 'arts-block',
  LIB: 'library',
  SL: 'science-lab',
  CF: 'cafeteria',
  CH: 'chapel',
  GT: 'gate-house',
};

/**
 * Returns building ID corresponding to a room ID (e.g. "CS-101" -> "cs-faculty").
 */
export function getBuildingIdFromRoom(roomId?: string): string | null {
  if (!roomId) return null;
  const prefix = Object.keys(ROOM_PREFIX_TO_BUILDING).find((p) =>
    roomId.toUpperCase().startsWith(p)
  );
  return prefix ? ROOM_PREFIX_TO_BUILDING[prefix] : null;
}
