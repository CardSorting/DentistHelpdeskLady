export function makeId(prefix, sequence) {
  const normalizedPrefix = String(prefix || "id").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "id";
  const normalizedSequence = String(Number(sequence || 0)).padStart(4, "0");
  return `${normalizedPrefix}_${normalizedSequence}`;
}