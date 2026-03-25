const MAX_TEXT_LENGTH = 1000;

const sensitiveValuePatterns = [
  /(authorization\s*[:=]\s*)([^\s,;]+)/gi,
  /((?:api[_-]?key|password|secret|token)\s*[:=]\s*["']?)([^\s,"';]+)(["']?)/gi,
  /((?:api[_-]?key|password|secret|token)"\s*:\s*")([^"]+)(")/gi,
];

export const sanitizeDeliveryText = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const sanitized = value
    .split("")
    .filter((character) => {
      const code = character.charCodeAt(0);

      return code >= 32 || code === 9 || code === 10 || code === 13;
    })
    .join("")
    .trim();

  const redacted = sensitiveValuePatterns.reduce((currentValue, pattern) => {
    return currentValue.replace(pattern, "$1[redacted]$3");
  }, sanitized);

  if (!redacted) {
    return null;
  }

  if (redacted.length <= MAX_TEXT_LENGTH) {
    return redacted;
  }

  return `${redacted.slice(0, MAX_TEXT_LENGTH)}...`;
};
