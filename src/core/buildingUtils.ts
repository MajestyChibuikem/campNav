export const ROOM_PREFIX_TO_BUILDING: Record<string, string> = {
  'CS-HOD': 'fc-hod-final-year',
  'CS-FY':  'fc-hod-final-year',
  'CS-CLS': 'fc-classes-100-300',
  'CS-LIB': 'fc-library',
  'CS-SEC': 'fc-secretary',
  'CS-ICT': 'fc-ict',
  'CS-CAF': 'fc-restaurant',
  CS:  'fc-hod-final-year',
  CF:  'fc-restaurant', // Callis Facit Restaurant (catering staff)
  LIB: 'fc-library',
};

// Room prefixes for other faculties/units (AD, LW, AR, SL, GT, CH) are intentionally
// unmapped: their buildings are not modelled in campus.json yet. People in those rooms
// are still searchable, but the UI shows them as "not on the map yet" instead of routing.

/**
 * Returns building ID corresponding to a room ID prefix (e.g. "CS-101" -> "fc-hod-final-year").
 * Longer prefixes are matched first.
 */
export function getBuildingIdFromRoom(roomId?: string): string | null {
  if (!roomId) return null;
  const upper = roomId.toUpperCase();
  // Sort keys by length descending so longer prefixes match first
  const prefix = Object.keys(ROOM_PREFIX_TO_BUILDING)
    .sort((a, b) => b.length - a.length)
    .find((p) => upper.startsWith(p));
  return prefix ? ROOM_PREFIX_TO_BUILDING[prefix] : null;
}
