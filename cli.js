#!/usr/bin/env node

const { readFileSync } = require('fs');
const { sort } = require('./index');

const input = readFileSync(0, 'utf8');
if (!input.trim()) {
  console.error('jsonabc: Expected JSON on stdin.');
  process.exitCode = 1;
} else {
  try {
    console.log(sort(input));
  } catch {
    // sort already reports parse errors on stderr.
    process.exitCode = 1;
  }
}
