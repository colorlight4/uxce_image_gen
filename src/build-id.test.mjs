// Run: node src/build-id.test.mjs — versioned() appends ?v=<id> only when an id is set.
import assert from 'node:assert/strict';
import { BUILD_ID, versioned } from './build-id.mjs';

assert.equal(BUILD_ID, '', 'source must keep the empty placeholder; only the deploy job fills it');
assert.equal(versioned('config/2027.json'), 'config/2027.json');
assert.equal(versioned('config/2027.json', ''), 'config/2027.json');
assert.equal(versioned('config/2027.json', 'abc123'), 'config/2027.json?v=abc123');
assert.equal(versioned('./vendor/config-validator.mjs', 'abc123'), './vendor/config-validator.mjs?v=abc123');
assert.equal(versioned('a', 'x y'), 'a?v=x%20y');

console.log('build-id.test.mjs: all assertions passed');
