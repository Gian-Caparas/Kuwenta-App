export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

export const isValidOptionalPhPhone = (phone) => {
  const trimmed = String(phone ?? "").trim();
  if (!trimmed) return true;
  const compact = trimmed.replace(/[\s-]/g, "");
  return /^(09|\+?639)\d{9}$/.test(compact);
};
