import {
  generateProtectedResourceMetadata,
  metadataCorsHandler,
  metadataCorsHeaders,
} from "@clerk/mcp-tools/next";
import {
  CLERK_ISSUER_URL,
  MCP_REQUIRED_SCOPES,
  MCP_RESOURCE_URL,
} from "@/lib/mcp";

export function GET() {
  const metadata = generateProtectedResourceMetadata({
    authServerUrl: CLERK_ISSUER_URL,
    resourceUrl: MCP_RESOURCE_URL,
    properties: {
      scopes_supported: MCP_REQUIRED_SCOPES,
    },
  });

  return Response.json(metadata, {
    headers: {
      ...metadataCorsHeaders,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export const OPTIONS = metadataCorsHandler();
