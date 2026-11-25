import { createSeedData, type MockDatabase } from "./seed";

const globalForMock = globalThis as unknown as { balitexMockDb?: MockDatabase };

function getDb(): MockDatabase {
  if (!globalForMock.balitexMockDb) {
    globalForMock.balitexMockDb = createSeedData();
  }
  return globalForMock.balitexMockDb;
}

export const mockDb = {
  get: getDb,
  reset: () => {
    globalForMock.balitexMockDb = createSeedData();
    return globalForMock.balitexMockDb;
  },
};