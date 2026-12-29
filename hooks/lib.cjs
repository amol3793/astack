// Shared helpers for astack hooks.
// Every hook receives one JSON object on stdin and answers on stdout.

const fs = require("fs");

function readInput() {
  try {
    return JSON.parse(fs.readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

module.exports = { readInput };
