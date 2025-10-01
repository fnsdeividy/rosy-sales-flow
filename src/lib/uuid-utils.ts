/**
 * Validates if a string is a valid UUID v4
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Validates if a string is a valid UUID (any version)
 */
export function isValidUUIDAnyVersion(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Known seed data IDs that are not valid UUIDs but exist in the database
 */
const KNOWN_SEED_IDS = [
  'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
  'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
  'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6',
  'Z9Y8X7W6-V5U4-T3S2-R1Q0-P9O8N7M6L5K4',
  'M1N2O3P4-Q5R6-S7T8-U9V0-W1X2Y3Z4A5B6'
];

/**
 * Checks if an ID is a known seed data ID
 */
export function isSeedDataId(id: string): boolean {
  return KNOWN_SEED_IDS.includes(id);
}

/**
 * Validates if a string is a valid UUID or a known seed ID
 */
export function isValidUUIDOrSeedId(uuid: string): boolean {
  return isValidUUIDAnyVersion(uuid) || isSeedDataId(uuid);
}

/**
 * Filters an array of objects to only include those with valid UUID ids or seed IDs
 */
export function filterValidUUIDs<T extends { id: string }>(items: T[]): T[] {
  return items.filter(item => isValidUUIDOrSeedId(item.id));
}

/**
 * Separates items into valid UUIDs, seed data, and invalid IDs
 */
export function categorizeIds<T extends { id: string }>(items: T[]): {
  validUUIDs: T[];
  seedData: T[];
  invalid: T[];
} {
  const validUUIDs: T[] = [];
  const seedData: T[] = [];
  const invalid: T[] = [];

  items.forEach(item => {
    if (isValidUUIDAnyVersion(item.id)) {
      validUUIDs.push(item);
    } else if (isSeedDataId(item.id)) {
      seedData.push(item);
    } else {
      invalid.push(item);
    }
  });

  return { validUUIDs, seedData, invalid };
}
