
export function createAdminBadge(identity) {
  if (identity?.role !== "admin") return null;

  const badge = document.createElement("img");

  badge.className = "wordii-admin-badge";
  badge.src = new URL(
    "../../assets/badges/admin.svg",
    import.meta.url
  ).href;

  badge.alt = "Admin";
  badge.title = "Wordii Chat Administrator";

  badge.style.width = "82px";
  badge.style.height = "auto";
  badge.style.verticalAlign = "middle";

  return badge;
}
