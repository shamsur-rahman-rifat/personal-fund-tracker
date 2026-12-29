import { jsonSchema } from "@/lib/mcp/jsonSchema";
import { defineTool } from "@/lib/mcp/registry";
import * as platformsService from "@/lib/services/platforms";

const platformProperties = {
  name: {
    type: "string",
    minLength: 1,
    maxLength: 50,
    description: "Platform identifier (also used as label if label is omitted)",
  },
  label: {
    type: "string",
    minLength: 1,
    maxLength: 60,
    description: "Display label (also used as name if name is omitted)",
  },
  icon: { type: "string", maxLength: 10, description: "Emoji icon, default 💳" },
  color: { type: "string", description: "Hex color for charts, e.g. #14b8a6" },
};

export function registerPlatformTools(server) {
  defineTool(
    server,
    "list_platforms",
    {
      title: "List platforms",
      description: "List the caller's own payment platforms/methods.",
      inputSchema: jsonSchema({}),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (ownerId) => platformsService.listPlatforms(ownerId)
  );

  defineTool(
    server,
    "add_platform",
    {
      title: "Add platform",
      description: "Add a new payment platform/method for the caller. At least one of name/label is required.",
      inputSchema: jsonSchema(platformProperties),
      annotations: { readOnlyHint: false, idempotentHint: false },
    },
    (ownerId, args) => platformsService.addPlatform(ownerId, args)
  );

  defineTool(
    server,
    "update_platform",
    {
      title: "Update platform",
      description: "Update an existing platform the caller owns. Renaming also updates past transactions.",
      inputSchema: jsonSchema(
        { id: { type: "string", description: "Platform id" }, ...platformProperties },
        ["id"]
      ),
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    (ownerId, { id, ...rest }) => platformsService.updatePlatform(ownerId, id, rest)
  );

  defineTool(
    server,
    "restore_default_platforms",
    {
      title: "Restore default platforms",
      description: "Add back any of the app's default platforms missing from the caller's list.",
      inputSchema: jsonSchema({}),
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    (ownerId) => platformsService.restoreDefaultPlatforms(ownerId)
  );
}
