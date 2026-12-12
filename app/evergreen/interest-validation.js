// The static Evergreen export appends this to the frozen consultation script.
for (const form of document.querySelectorAll('form[data-request-type="interest"]')) {
  if (form.dataset.interestValidation) continue;
  form.dataset.interestValidation = "true";
  const email = form.elements.namedItem("email");
  const preference = form.elements.namedItem("contactPreference");

  // The shared form disables Email and deselects it while an address is
  // incomplete. Keep the existing choice visible while native validation
  // blocks sending so choosing No preference fires a real change event.
  let prefersEmail = preference.value === "Email";
  preference.addEventListener("change", () => { prefersEmail = preference.value === "Email"; });
  email.addEventListener("blur", () => { if (!email.value.trim()) prefersEmail = false; });
  email.addEventListener("input", () => {
    if (prefersEmail && email.value.trim()) preference.value = "Email";
  });

  // Match the inquiry service's character checks. Keep the original text
  // available to edit and never consume a security token for a local error.
  for (const [name, hint] of [
    ["firstName", "Please retype your first name without hidden formatting characters."],
    ["lastName", "Please retype your last name without hidden formatting characters."],
    ["notes", "Please retype your note without hidden formatting or joined emoji, or leave it blank."],
  ]) {
    const field = form.elements.namedItem(name);
    const validate = () => {
      const text = name === "notes" ? field.value.replace(/[\r\n\t]/g, "") : field.value;
      field.setCustomValidity(/[\p{Cc}\p{Cf}]/u.test(text) ? hint : "");
    };
    field.addEventListener("input", validate);
    validate();
    if (name === "notes") {
      field.addEventListener("invalid", () => { field.closest("details").open = true; });
    }
  }
}
