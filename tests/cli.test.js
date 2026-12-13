import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
    handleJsonRpcMessage,
    parseCliArgs,
    SERVER_NAME,
    TOOL_DEFINITIONS,
} from '../bin/cli.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/cli.mjs');

describe('companion-mcp-github Shopify App Store CLI & MCP Server', () => {
    it('prints help text with --help', async () => {
        const output = await new Promise((resolve, reject) => {
            const child = spawn(process.execPath, [CLI_PATH, '--help'], {
                stdio: ['ignore', 'pipe', 'pipe'],
            });
            let stdout = '';
            child.stdout.on('data', (chunk) => {
                stdout += chunk.toString('utf8');
            });
            child.on('error', reject);
            child.on('close', (code) => {
                assert.equal(code, 0);
                resolve(stdout);
            });
        });

        assert.match(output, /Shopify App Store Scraper/);
        assert.match(output, /--mcp/);
        assert.match(output, /--mode/);
        assert.match(output, /rilafish\/shopify-app-store-leads-mcp/);
    });

    it('parses CLI flags cleanly for both apps and reviews modes', () => {
        const appsParsed = parseCliArgs([
            '--search',
            'email marketing,loyalty',
            '--categories',
            'marketing-and-conversion',
            '--built-for-shopify',
            '--free-plan',
            '--require-email',
            '--min-rating',
            '4.5',
            '--negative-samples',
            '--max-items',
            '15',
            '--only-new',
        ]);

        assert.equal(appsParsed.input.mode, 'apps');
        assert.deepEqual(appsParsed.input.searchQueries, ['email marketing', 'loyalty']);
        assert.deepEqual(appsParsed.input.categorySlugs, ['marketing-and-conversion']);
        assert.equal(appsParsed.input.builtForShopifyOnly, true);
        assert.equal(appsParsed.input.hasFreePlan, true);
        assert.equal(appsParsed.input.requireSupportEmail, true);
        assert.equal(appsParsed.input.minRating, 4.5);
        assert.equal(appsParsed.input.includeNegativeReviewSamples, true);
        assert.equal(appsParsed.input.maxItems, 15);
        assert.equal(appsParsed.input.onlyNew, true);

        const revParsed = parseCliArgs([
            '--mode',
            'reviews',
            '--apps',
            'klaviyo-email-marketing',
            '--ratings',
            '1,2',
            '--sort',
            'newest',
            '--max-items',
            '20',
        ]);
        assert.equal(revParsed.input.mode, 'reviews');
        assert.deepEqual(revParsed.input.appHandlesOrUrls, ['klaviyo-email-marketing']);
        assert.deepEqual(revParsed.input.reviewRatings, [1, 2]);
        assert.equal(revParsed.input.reviewSortBy, 'newest');
        assert.equal(revParsed.input.maxItems, 20);
    });

    it('handles MCP initialize, tools/list, and tools/call JSON-RPC messages', async () => {
        const initRes = await handleJsonRpcMessage({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: { protocolVersion: '2024-11-05' },
        });
        assert.equal(initRes.result.serverInfo.name, SERVER_NAME);
        assert.equal(initRes.result.protocolVersion, '2024-11-05');

        const listRes = await handleJsonRpcMessage({
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/list',
        });
        assert.equal(listRes.result.tools.length, TOOL_DEFINITIONS.length);
        assert.equal(listRes.result.tools[0].name, 'search_shopify_apps');
        assert.equal(listRes.result.tools[1].name, 'get_shopify_competitor_reviews');

        const mockReviews = [
            {
                recordType: 'review',
                appHandle: 'klaviyo-email-marketing',
                merchantStoreName: 'LEMMO',
                rating: 1,
                churnSignals: ['support_delay', 'billing_dispute'],
                markdownBrief: '### LEMMO — 1★ on Klaviyo [support_delay, billing_dispute]',
            },
        ];

        const callRes = await handleJsonRpcMessage(
            {
                jsonrpc: '2.0',
                id: 3,
                method: 'tools/call',
                params: {
                    name: 'get_shopify_competitor_reviews',
                    arguments: {
                        appHandlesOrUrls: ['klaviyo-email-marketing'],
                        reviewRatings: [1, 2],
                        maxItems: 5,
                    },
                },
            },
            {
                runApifyActorImpl: async (input) => {
                    assert.equal(input.mode, 'reviews');
                    assert.deepEqual(input.appHandlesOrUrls, ['klaviyo-email-marketing']);
                    assert.deepEqual(input.reviewRatings, [1, 2]);
                    return mockReviews;
                },
            },
        );

        assert.equal(callRes.result.isError, undefined);
        assert.match(callRes.result.content[0].text, /LEMMO/);
        assert.equal(callRes.result.structuredContent.count, 1);
    });
});
