import { createSeedData, type MockDatabase } from "./seed.js";

const MOCK_VERSION = 19;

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
  reset: () => {
    globalForMock.balitexMockDb = createSeedData();
    globalForMock.balitexMockVersion = MOCK_VERSION;
    return globalForMock.balitexMockDb;
  },
};