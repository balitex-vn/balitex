import { createSeedData, type MockDatabase } from "./seed.js";

/** Bump when seed shape or reference catalog codes change — forces in-memory DB refresh. */
const MOCK_VERSION = 21;

const globalForMock = globalThis as unknown as {
  balitexMockDb?: MockDatabase;
  balitexMockVersion?: number;
};

function getDb(): MockDatabase {
  if (!globalForMock.balitexMockDb || globalForMock.balitexMockVersion !== MOCK_VERSION) {
    globalForMock.balitexMockDb = createSeedData();
    globalForMock.balitexMockVersion = MOCK_VERSION;
  }
  return globalForMock.balitexMockDb;
}

export const mockDb = {
  get: getDb,
  version: MOCK_VERSION,
  reset: () => {
    globalForMock.balitexMockDb = createSeedData();
    globalForMock.balitexMockVersion = MOCK_VERSION;
    return globalForMock.balitexMockDb;
  },
};