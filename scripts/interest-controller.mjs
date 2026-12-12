import assert from "node:assert/strict";

// Apply these changes only to Evergreen's two public exports. The shared
// controller also serves archived designs and must remain byte-identical.
export function buildInterestController(shared, validation) {
  let code = String(shared);
  function replaceOnce(original, replacement) {
    assert.equal(code.split(original).length, 2, "Review the shared form controller before exporting Evergreen");
    code = code.replace(original, () => replacement);
  }

  // An ignored eleventh digit is harmless unless an earlier replacement
  // was refused. Only an accepted edit can dismiss that warning.
  replaceOnce("function explainFullNumber() {", `function explainFullNumber() {
      if (phoneInputError) { setPhoneError(phoneInputError); return; }`);

  // The retry window is enforced by the service clock. Use a same-origin
  // response date on the first valid submit, with fields already locked.
  // Never resample for a retry, even after an ambiguous network result.
  replaceOnce("startedAt: Date.now()", "startedAt: null");
  const send = "const response = await fetch(endpoint, {";
  replaceOnce(send, `if (deliveryAttempt.startedAt === null) {
          let timestamp;
          try {
            const clock = await fetch("/", { method: "HEAD", credentials: "omit", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(1500) });
            if (clock.ok) timestamp = Date.parse(clock.headers.get("date"));
          } catch { /* A failed clock check must not block a valid inquiry. */ }
          if (!active) return;
          deliveryAttempt.startedAt = Number.isSafeInteger(timestamp) ? timestamp : Date.now();
        }
        ${send}`);

  return code + String(validation);
}
