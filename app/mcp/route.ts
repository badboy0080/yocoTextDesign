import { normalizeWithDeepSeek } from "../../lib/deepseek-normalizer";
import {
  consumeMcpKeyRate,
  peekAccountCredits,
  prepareCreditSpend,
  spendCredits,
} from "../../lib/edgeone-rate-limit";
import { authenticateApiKey } from "../../lib/mcp-api-keys";
import { handleMcpHttp } from "../../lib/mcp-http";
import { MCP_THEMES } from "../../lib/mcp-themes";
import { quotaAccountById } from "../../lib/local-accounts";
import { getDeepseekApiKey, getDeepseekModel } from "../../lib/runtime-env";

export const dynamic = "force-dynamic";

function deps() {
  return {
    authenticate: authenticateApiKey,
    loadAccount: quotaAccountById,
    peekCredits: peekAccountCredits,
    consumeRate: consumeMcpKeyRate,
    prepareCreditSpend,
    spendCredits,
    normalizeWithDeepSeek: (source: string, assignment: { mode: string; theme?: string }) =>
      normalizeWithDeepSeek(source, getDeepseekApiKey(), getDeepseekModel(), assignment),
    listThemes: () => MCP_THEMES,
  };
}

function respond(request: Request) {
  return handleMcpHttp(request, deps());
}

export function OPTIONS(request: Request) {
  return respond(request);
}

export function GET(request: Request) {
  return respond(request);
}

export function POST(request: Request) {
  return respond(request);
}

export function DELETE(request: Request) {
  return respond(request);
}
