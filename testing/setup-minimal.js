/**
 * Minimal Test Environment Setup
 */

// Global test utilities
global.testUtils = {
  // Wait for async updates
  waitForAsync: () => new Promise(resolve => setImmediate(resolve)),
  
  // Mock network conditions
  mockSlowNetwork: () => {
    jest.useFakeTimers();
    global.fetch = jest.fn(() =>
      new Promise(resolve => {
        setTimeout(() => {
          resolve({
            ok: true,
            json: async () => ({}),
          });
        }, 2000);
      })
    );
  },
  
  // Mock offline
  mockOffline: () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network request failed'))
    );
  },
  
  // Restore network
  restoreNetwork: () => {
    jest.useRealTimers();
    global.fetch = jest.requireActual('node-fetch');
  },
};

// Custom matchers
expect.extend({
  toBeWithinRange(received, floor, ceiling) {
    const pass = received >= floor && received <= ceiling;
    if (pass) {
      return {
        message: () =>
          `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      };
    } else {
      return {
        message: () =>
          `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      };
    }
  },
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
  jest.clearAllTimers();
});
