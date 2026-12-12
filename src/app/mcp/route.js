import {
  createFundTrackerMcpRoute,
  mcpCorsHeaders,
} from "@/lib/mcp-server";

export const dynamic = "force-dynamic";

const route = createFundTrackerMcpRoute();

function preflight() {
  return new Response(null, { status: 204, headers: mcpCorsHeaders });
}

export {
  route as GET,
  route as POST,
  route as DELETE,
  preflight as OPTIONS,
};
