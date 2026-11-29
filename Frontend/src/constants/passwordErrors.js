export const PASSWORD_REQUIREMENT_LABELS = [
  {
    match: "at least 6 characters",
    label: "at least 6 characters",
  },
  {
    match: "upper case",
    label: "at least one uppercase letter",
  },
  {
    match: "numeric",
    label: "at least one number",
  },
  {
    match: "non-alphanumeric",
    label: "at least one special character",
  },
];

export const getFirebasePasswordError = (err) => {
  const code = err?.code || "";
  const rawMessage = String(err?.message || "");

  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists.";
  }

  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }

  if (code === "auth/weak-password") {
    return "Password is too weak. Use at least 6 characters, an uppercase letter, a number, and a special character.";
  }

  if (code === "auth/password-does-not-meet-requirements") {
    const bracketMatch = rawMessage.match(/\[([^\]]+)\]/);
    const missingSource = bracketMatch ? bracketMatch[1] : rawMessage;

    const matchedRequirements = PASSWORD_REQUIREMENT_LABELS
      .filter((item) => missingSource.includes(item.match))
      .map((item) => item.label);

    if (matchedRequirements.length > 0) {
      return `Your password must include: ${matchedRequirements.join(", ")}.`;
    }

    return "Your password does not meet the security requirements.";
  }

  return "Could not register account. Please check your details and try again.";
};