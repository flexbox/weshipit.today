import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { NextApiRequest, NextApiResponse } from 'next';
import { createBusinessesMcpServer } from '../../utils/hq/businesses/mcp-server';
import { bearerMatches } from '../../utils/hq/businesses/token';
import { getHqAdmin } from '../../utils/hq/supabase';

/**
 * MCP endpoint of HQ, for the Monday task (docs/hq/mcp.md). Protected by
 * the bearer token HQ_MCP_TOKEN; without it, or while the variable is
 * unset, every request is refused. Stateless: one server per request, a
 * JSON answer, no session to keep between two function instances.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (!bearerMatches(req.headers.authorization, process.env.HQ_MCP_TOKEN)) {
    res.setHeader('WWW-Authenticate', 'Bearer realm="weshipit-hq"');
    return res.status(401).json({
      error: { code: -32001, message: 'Unauthorized' },
      id: null,
      jsonrpc: '2.0',
    });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({
      error: { code: -32000, message: 'Method not allowed.' },
      id: null,
      jsonrpc: '2.0',
    });
  }

  const server = createBusinessesMcpServer(getHqAdmin());
  const transport = new StreamableHTTPServerTransport({
    enableJsonResponse: true,
    sessionIdGenerator: undefined,
  });
  res.on('close', () => {
    void transport.close();
    void server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error('[hq] mcp: request failed', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: { code: -32603, message: 'Internal server error' },
        id: null,
        jsonrpc: '2.0',
      });
    }
  }
}
