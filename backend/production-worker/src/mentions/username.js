export function normalizeUsername(value) {
  if (typeof value !== "string") return null;

  const name = value.trim()
    .replace(/^@/, "")
    .toLowerCase();

  if (/^[a-z0-9_]{3,15}$/.test(name)) {
    return name;
  }

  if (/^[a-z0-9_]{3,15}#[0-9]{3}$/.test(name)) {
    return name.replace("#", "-");
  }

  return null;
}
