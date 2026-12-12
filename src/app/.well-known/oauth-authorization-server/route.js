import {
  metadataCorsHandler,
  metadataCorsHeaders,
} from "@clerk/mcp-tools/next";
import {
  CLERK_ISSUER_URL,
  deriveAuthorizationServerMetadataUrl,
} from "@/lib/mcp";

export async function GET() {
  const discoveryUrl = deriveAuthorizationServerMetadataUrl(CLERK_ISSUER_URL);

  try {
    const res = await fetch(discoveryUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return Response.json(
        { error: "authorization_server_metadata_unavailable" },
        { status: 502, headers: metadataCorsHeaders }
      );
    }

    const metadata = await res.json();
    return Response.json(metadata, {
      headers: {
        ...metadataCorsHeaders,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return Response.json(
      { error: "authorization_server_metadata_unavailable" },
      { status: 502, headers: metadataCorsHeaders }
    );
  }
}

export const OPTIONS = metadataCorsHandler();
