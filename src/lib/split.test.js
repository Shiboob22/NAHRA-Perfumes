import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitMode } from './split.js';

test('en chars → chars', () => assert.equal(splitMode('en', 'chars'), 'chars'));
test('ar chars → words', () => assert.equal(splitMode('ar', 'chars'), 'words'));
test('ar lines → lines', () => assert.equal(splitMode('ar', 'lines'), 'lines'));
test('ar words → words', () => assert.equal(splitMode('ar', 'words'), 'words'));
test('en lines → lines', () => assert.equal(splitMode('en', 'lines'), 'lines'));
