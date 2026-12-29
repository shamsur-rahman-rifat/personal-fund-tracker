import { fromJsonSchema } from "@modelcontextprotocol/server";

/**
 * The installed SDK (2.5.0) can only turn a zod schema into the JSON Schema
 * MCP clients need when the schema is zod v4 (via its `toJSONSchema`). This
 * app's own zod dependency is v3 (kept for its existing form schemas), so
 * tool input shapes here are written as plain JSON Schema and wrapped with
 * `fromJsonSchema`. Runtime validation still happens in `lib/services/*`
 * with zod — this only controls what MCP clients see for autocomplete/UI.
 */
export function jsonSchema(properties, required = []) {
  return fromJsonSchema({
    type: "object",
    properties,
    required,
    additionalProperties: false,
  });
}
