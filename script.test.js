import test from "node:test";
import assert from "node:assert/strict";
import { evaluatePassword, hasPredictablePattern } from "./script.js";

test("empty password returns empty state with all criteria false", () => {
  const result = evaluatePassword("");
  assert.equal(result.isEmpty, true);
  assert.equal(result.level, "empty");
  assert.equal(result.label, "Not entered");
  assert.equal(result.percent, 0);
  assert.equal(result.allRequirementsMet, false);
  assert.deepEqual(result.suggestions, []);
});

test("short lowercase password is Very Weak and lists missing criteria", () => {
  const result = evaluatePassword("abc");
  assert.equal(result.isEmpty, false);
  assert.equal(result.level, "very-weak");
  assert.equal(result.label, "Very Weak");
  assert.equal(result.criteria.lowercase, true);
  assert.equal(result.criteria.length, false);
  assert.equal(result.criteria.uppercase, false);
  assert.equal(result.criteria.number, false);
  assert.equal(result.criteria.special, false);
  assert.equal(result.suggestions.length, 4);
});

test("common password is Very Weak and warns about predictable patterns", () => {
  const result = evaluatePassword("password");
  assert.equal(result.level, "very-weak");
  assert.equal(result.label, "Very Weak");
  assert.equal(hasPredictablePattern("password"), true);
  assert.ok(
    result.suggestions.includes(
      "Avoid common passwords and predictable patterns."
    )
  );
});

test("8+ chars with lowercase only is Weak", () => {
  const result = evaluatePassword("mypassphrase");
  assert.equal(result.level, "weak");
  assert.equal(result.label, "Weak");
  assert.equal(result.criteria.length, true);
  assert.equal(result.criteria.lowercase, true);
});

test("8+ chars with lower + upper is Medium", () => {
  const result = evaluatePassword("MyPassphrase");
  assert.equal(result.level, "medium");
  assert.equal(result.label, "Medium");
});

test("8+ chars with lower + upper + number is Strong", () => {
  const result = evaluatePassword("MyPassphrase9");
  assert.equal(result.level, "strong");
  assert.equal(result.label, "Strong");
});

test("all 5 criteria without predictable patterns is Very Strong", () => {
  const result = evaluatePassword("MapleTree9!");
  assert.equal(result.level, "very-strong");
  assert.equal(result.label, "Very Strong");
  assert.equal(result.percent, 100);
  assert.equal(result.allRequirementsMet, true);
  assert.deepEqual(result.suggestions, []);
});

test("repeated characters or sequential numbers trigger predictable pattern check", () => {
  assert.equal(hasPredictablePattern("aaaaA1!b"), true);
  assert.equal(hasPredictablePattern("Tiger1234!"), true);
  const result = evaluatePassword("Tiger1234!");
  assert.equal(result.allRequirementsMet, false);
  assert.equal(result.level, "strong");
  assert.ok(
    result.suggestions.includes(
      "Avoid common passwords and predictable patterns."
    )
  );
});
