const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const scriptPath = path.join(__dirname, "..", "script.js");

test("landing page script initializes safely when homepage elements are missing", () => {
  const previousWindow = global.window;
  const previousDocument = global.document;
  const previousIntersectionObserver = global.IntersectionObserver;
  const previousCrypto = global.crypto;
  const previousPerformance = global.performance;

  global.window = { matchMedia: () => ({ matches: false }) };
  global.document = {
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
  };
  global.IntersectionObserver = class {
    constructor() {}
    observe() {}
    unobserve() {}
  };
  global.crypto = {
    getRandomValues(array) {
      for (let index = 0; index < array.length; index += 1) {
        array[index] = 1;
      }
      return array;
    },
  };
  global.performance = { now: () => 0 };

  try {
    delete require.cache[require.resolve(scriptPath)];
    assert.doesNotThrow(() => {
      require(scriptPath);
    });
  } finally {
    global.window = previousWindow;
    global.document = previousDocument;
    global.IntersectionObserver = previousIntersectionObserver;
    global.crypto = previousCrypto;
    global.performance = previousPerformance;
    delete require.cache[require.resolve(scriptPath)];
  }
});
