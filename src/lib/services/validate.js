/** Parses `data` against `schema`, throwing the first issue's message on failure. */
export function parseOrThrow(schema, data) {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid input");
  }
  return parsed.data;
}
