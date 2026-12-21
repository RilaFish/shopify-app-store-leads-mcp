#!/usr/bin/env node
/**
 * Shopify App Store Scraper — Pricing, Emails & Reviews CLI + Stdio MCP Server.
 *
 * Zero-dependency Node.js ESM wrapper around the hosted Apify Actor:
 * https://apify.com/rilafish/shopify-app-store-leads-mcp
 *
 * Usage:
 *   node bin/cli.mjs --help
 *   node bin/cli.mjs --mcp
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --search "email marketing" --max-items 5 --markdown
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --mode reviews --apps klaviyo-email-marketing --ratings 1,2 --max-items 10
 */

import readline from 'node:readline';
import { pathToFileURL } from 'node:url';

export const SERVER_NAME = 'shopify-app-store-leads-mcp';
export const SERVER_VERSION = '1.0.0';
export const DEFAULT_PROTOCOL_VERSION = '2024-11-05';
export const DEFAULT_ACTOR_ID = 'rilafish~shopify-app-store-leads-mcp';
export const APIFY_BASE_URL = 'https://api.apify.com/v2';

export const TOOL_DEFINITIONS = [
    {
        name: 'search_shopify_apps',
        description:
            'Discover and enrich Shopify App Store apps by keyword search, category slugs, or direct handles/URLs. Returns structured USD pricing plans, Built for Shopify badges, verified developer support emails, websites, integrations, optional 1-2 star pain-point quotes, and Markdown briefs.',
        inputSchema: {
            type: 'object',
            properties: {
                searchQueries: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Search keywords on apps.shopify.com (e.g. ["email marketing", "upsell"]).',
                },
                categorySlugs: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Shopify App Store category slugs or URLs (e.g. ["marketing-and-conversion", "store-design"]).',
                },
                appHandlesOrUrls: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Specific app handles or full URLs (e.g. ["klaviyo-email-marketing", "avada-seo-suite"]).',
                },
                builtForShopifyOnly: {
                    type: 'boolean',
                    default: false,
                    description: 'Return only apps holding Shopify Built for Shopify badge.',
                },
                hasFreePlan: {
                    type: 'boolean',
                    default: false,
                    description: 'Return only apps offering a Free or Free-to-install tier.',
                },
                requireSupportEmail: {
                    type: 'boolean',
                    default: false,
                    description: 'Skip apps without a verified developer supportEmail.',
                },
                minRating: {
                    type: 'number',
                    minimum: 0,
                    maximum: 5,
                    description: 'Optional minimum average star rating.',
                },
                maxRating: {
                    type: 'number',
                    minimum: 0,
                    maximum: 5,
                    description: 'Optional maximum average star rating.',
                },
                includeNegativeReviewSamples: {
                    type: 'boolean',
                    default: false,
                    description: 'Attach top 3 recent 1-2 star pain-point reviews per matched app.',
                },
                maxItems: {
                    type: 'integer',
                    default: 10,
                    minimum: 1,
                    maximum: 1000,
                    description: 'Maximum number of enriched Shopify apps to deliver.',
                },
                onlyNew: {
                    type: 'boolean',
                    default: false,
                    description: 'Skip app handles already delivered in earlier runs using stateStoreName.',
                },
                stateStoreName: {
                    type: 'string',
                    default: 'shopify-apps-seen-v1',
                    description: 'Persistent Key-Value Store deduplication state identifier when onlyNew=true.',
                },
            },
        },
    },
    {
        name: 'get_shopify_competitor_reviews',
        description:
            'Extract competitor churn & unhappy Shopify merchant review leads (1-5 stars) for one or more Shopify apps. Returns merchant store name, country, app tenure, review date, full body, developer reply, and automated churnSignals tags (pricing_hike, support_delay, bug_broken, billing_dispute, switching_away).',
        inputSchema: {
            type: 'object',
            required: ['appHandlesOrUrls'],
            properties: {
                appHandlesOrUrls: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Competitor Shopify app handles or URLs (e.g. ["klaviyo-email-marketing"]).',
                },
                reviewRatings: {
                    type: 'array',
                    items: { type: 'integer', minimum: 1, maximum: 5 },
                    default: [1, 2, 3],
                    description: 'Star ratings to include (default [1, 2, 3] for unhappy merchant leads).',
                },
                reviewSortBy: {
                    type: 'string',
                    enum: ['newest', 'relevance'],
                    default: 'newest',
                    description: 'Sort order for reviews.',
                },
                maxItems: {
                    type: 'integer',
                    default: 20,
                    minimum: 1,
                    maximum: 1000,
                    description: 'Maximum number of merchant reviews to deliver.',
                },
                onlyNew: {
                    type: 'boolean',
                    default: false,
                    description: 'Skip review IDs already delivered in earlier runs.',
                },
                stateStoreName: {
                    type: 'string',
                    default: 'shopify-apps-seen-v1',
                    description: 'Persistent Key-Value Store deduplication state identifier when onlyNew=true.',
                },
            },
        },
    },
];

export function printHelp() {
    console.log(`Shopify App Store Scraper — Pricing, Emails & Reviews MCP / CLI (${SERVER_VERSION})
Hosted Apify Actor: https://apify.com/rilafish/shopify-app-store-leads-mcp

USAGE:
  shopify-app-store-leads-mcp --mcp                    Start stdio MCP server (JSON-RPC 2.0)
  shopify-app-store-leads-mcp [options]                Run live Shopify App Store extraction via Apify API

OPTIONS:
  --mode <apps|reviews>       Extraction mode (default: apps)
  --search <csv>              Comma-separated search queries (e.g. "email marketing,loyalty")
  --categories <csv>          Comma-separated category slugs (e.g. marketing-and-conversion,store-design)
  --apps <csv>                Comma-separated app handles or URLs (e.g. klaviyo-email-marketing,avada-seo-suite)
  --built-for-shopify         Filter to Built for Shopify apps only (apps mode)
  --free-plan                 Filter to apps with a Free plan only (apps mode)
  --require-email             Filter to apps with a verified supportEmail (apps mode)
  --min-rating <n>            Minimum average star rating 0-5 (apps mode)
  --max-rating <n>            Maximum average star rating 0-5 (apps mode)
  --negative-samples          Attach top 3 recent 1-2 star pain-point reviews per app (apps mode)
  --ratings <csv>             Star ratings for reviews mode (default: 1,2,3)
  --sort <newest|relevance>   Review sort order (default: newest)
  --max-items <n>             Max records to deliver (default: 10)
  --only-new                  Skip records seen in earlier runs
  --state-store-name <name>   Deduplication state identifier (default: shopify-apps-seen-v1)
  --markdown                  Print markdownBrief summaries instead of raw JSON
  --help, -h                  Show this help

ENVIRONMENT:
  APIFY_TOKEN                 Required Apify API token (https://console.apify.com/settings/integrations)
  APIFY_ACTOR_ID              Optional override (default: ${DEFAULT_ACTOR_ID})
`);
}

function splitCsv(val) {
    return String(val || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export function parseCliArgs(argv) {
    const opts = {
        mcp: false,
        help: false,
        markdown: false,
        input: {
            mode: 'apps',
            maxItems: 10,
            onlyNew: false,
        },
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        const next = () => {
            i += 1;
            return argv[i];
        };

        switch (arg) {
            case '--mcp':
                opts.mcp = true;
                break;
            case '--help':
            case '-h':
                opts.help = true;
                break;
            case '--markdown':
                opts.markdown = true;
                break;
            case '--mode':
                opts.input.mode = String(next() || 'apps').toLowerCase() === 'reviews' ? 'reviews' : 'apps';
                break;
            case '--search':
                opts.input.searchQueries = splitCsv(next());
                break;
            case '--categories':
                opts.input.categorySlugs = splitCsv(next());
                break;
            case '--apps':
                opts.input.appHandlesOrUrls = splitCsv(next());
                break;
            case '--built-for-shopify':
                opts.input.builtForShopifyOnly = true;
                break;
            case '--free-plan':
                opts.input.hasFreePlan = true;
                break;
            case '--require-email':
                opts.input.requireSupportEmail = true;
                break;
            case '--min-rating':
                opts.input.minRating = Number(next());
                break;
            case '--max-rating':
                opts.input.maxRating = Number(next());
                break;
            case '--negative-samples':
                opts.input.includeNegativeReviewSamples = true;
                break;
            case '--ratings':
                opts.input.reviewRatings = splitCsv(next())
                    .map((n) => Number(n))
                    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5);
                break;
            case '--sort':
                opts.input.reviewSortBy =
                    String(next() || 'newest').toLowerCase() === 'relevance' ? 'relevance' : 'newest';
                break;
            case '--max-items':
                opts.input.maxItems = Math.max(1, Number(next()) || 10);
                break;
            case '--only-new':
                opts.input.onlyNew = true;
                break;
            case '--state-store-name':
            case '--state-key':
                opts.input.stateStoreName = next();
                break;
            default:
                break;
        }
    }

    return opts;
}

export async function runApifyActor(actorInput, options = {}) {
    const token = options.token ?? process.env.APIFY_TOKEN;
    const actorId = options.actorId ?? process.env.APIFY_ACTOR_ID ?? DEFAULT_ACTOR_ID;
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;

    if (!token) {
        throw new Error(
            'Missing APIFY_TOKEN environment variable. Get your token at https://console.apify.com/settings/integrations',
        );
    }

    const endpoint = `${APIFY_BASE_URL}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&format=json&clean=true`;
    const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actorInput),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`Apify API error (HTTP ${response.status}): ${body.slice(0, 300)}`);
    }

    return await response.json();
}

export async function handleJsonRpcMessage(message, options = {}) {
    const { id, method, params = {} } = message || {};

    if (method === 'initialize') {
        return {
            jsonrpc: '2.0',
            id,
            result: {
                protocolVersion: params.protocolVersion || DEFAULT_PROTOCOL_VERSION,
                capabilities: { tools: {} },
                serverInfo: {
                    name: SERVER_NAME,
                    version: SERVER_VERSION,
                },
            },
        };
    }

    if (method === 'notifications/initialized') {
        return null;
    }

    if (method === 'ping') {
        return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
        return {
            jsonrpc: '2.0',
            id,
            result: { tools: TOOL_DEFINITIONS },
        };
    }

    if (method === 'tools/call') {
        const toolName = params.name;
        const args = params.arguments || {};
        const invokeActor = options.runApifyActorImpl ?? runApifyActor;

        if (
            toolName !== 'search_shopify_apps' &&
            toolName !== 'get_shopify_competitor_reviews'
        ) {
            return {
                jsonrpc: '2.0',
                id,
                error: { code: -32601, message: `Unknown tool: ${toolName}` },
            };
        }

        try {
            const actorInput =
                toolName === 'get_shopify_competitor_reviews'
                    ? {
                          mode: 'reviews',
                          appHandlesOrUrls: Array.isArray(args.appHandlesOrUrls)
                              ? args.appHandlesOrUrls
                              : [],
                          reviewRatings: Array.isArray(args.reviewRatings)
                              ? args.reviewRatings
                              : [1, 2, 3],
                          reviewSortBy: args.reviewSortBy || 'newest',
                          maxItems: args.maxItems || 20,
                          onlyNew: Boolean(args.onlyNew),
                          ...(args.stateStoreName || args.stateKey
                              ? { stateStoreName: args.stateStoreName || args.stateKey }
                              : {}),
                      }
                    : {
                          mode: 'apps',
                          ...args,
                      };

            const items = await invokeActor(actorInput, options);
            const list = Array.isArray(items) ? items : [];
            const markdownSummary = list
                .map((item) => item?.markdownBrief)
                .filter(Boolean)
                .join('\n\n---\n\n');

            return {
                jsonrpc: '2.0',
                id,
                result: {
                    content: [
                        {
                            type: 'text',
                            text: markdownSummary || JSON.stringify(list, null, 2),
                        },
                    ],
                    structuredContent: {
                        count: list.length,
                        records: list,
                    },
                },
            };
        } catch (err) {
            return {
                jsonrpc: '2.0',
                id,
                result: {
                    isError: true,
                    content: [{ type: 'text', text: `Error: ${err.message}` }],
                },
            };
        }
    }

    return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
    };
}

function startStdioMcpServer() {
    const rl = readline.createInterface({
        input: process.stdin,
        terminal: false,
    });

    rl.on('line', async (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg;
        try {
            msg = JSON.parse(trimmed);
        } catch {
            process.stdout.write(
                `${JSON.stringify({
                    jsonrpc: '2.0',
                    id: null,
                    error: { code: -32700, message: 'Parse error' },
                })}\n`,
            );
            return;
        }

        const response = await handleJsonRpcMessage(msg);
        if (response) {
            process.stdout.write(`${JSON.stringify(response)}\n`);
        }
    });
}

async function main() {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
        printHelp();
        return;
    }
    if (opts.mcp) {
        startStdioMcpServer();
        return;
    }

    const items = await runApifyActor(opts.input);
    if (opts.markdown && Array.isArray(items)) {
        for (const item of items) {
            if (item?.markdownBrief) {
                console.log(item.markdownBrief);
                console.log('\n---\n');
            }
        }
    } else {
        console.log(JSON.stringify(items, null, 2));
    }
}

const isDirectRun =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
    main().catch((err) => {
        console.error(err.message);
        process.exit(1);
    });
}
