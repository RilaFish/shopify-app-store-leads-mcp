# Shopify App Store Scraper — Pricing, Emails & Reviews MCP

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Actor](https://img.shields.io/badge/Apify-rilafish%2Fshopify--app--store--leads--mcp-purple)](https://apify.com/rilafish/shopify-app-store-leads-mcp)
[![Glama MCP Server](https://glama.ai/mcp/servers/RilaFish/shopify-app-store-leads-mcp/badge)](https://glama.ai/mcp/servers/RilaFish/shopify-app-store-leads-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-rilafish-shopify-app-store-leads-mcp-99b0f8f8/badge.svg)](https://www.tensorblock.co/mcp/servers/github-rilafish-shopify-app-store-leads-mcp-99b0f8f8)


Zero-dependency Node.js CLI and stdio **Model Context Protocol (MCP)** server wrapping the hosted Apify Actor [`rilafish/shopify-app-store-leads-mcp`](https://apify.com/rilafish/shopify-app-store-leads-mcp).

Extract **Shopify App Store SaaS intelligence & verified developer B2B contacts** (`supportEmail`, `developerWebsite`, `developerPartnerUrl`, normalized USD `pricingPlans`, `builtForShopify`, `worksWith`) OR switch to **`reviews` mode** to capture **1–3 star unhappy merchant leads** tagged automatically with `pricing_hike`, `support_delay`, `bug_broken`, `billing_dispute`, and `switching_away`.

![Shopify App Store Leads, Pricing and Churn Reviews MCP Preview](https://rilafish.github.io/assets/previews/shopify-app-store-leads-mcp-preview.png)

## Quick Start

### 1. Hosted Apify MCP (Recommended — Zero Local Install)

Add to Claude Desktop, Cursor, Claude Code, or Windsurf (see [`mcp-config.example.json`](./mcp-config.example.json)):

```json
{
  "mcpServers": {
    "shopify-app-store": {
      "url": "https://mcp.apify.com/?actors=rilafish/shopify-app-store-leads-mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

### 2. Local Stdio MCP Server (Zero Clone via `npx`)

```json
{
  "mcpServers": {
    "shopify-app-store-stdio": {
      "command": "npx",
      "args": ["-y", "github:RilaFish/shopify-app-store-leads-mcp", "--mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run via Docker:

```bash
docker build -t shopify-app-store-leads-mcp .
docker run -i --rm -e APIFY_TOKEN="YOUR_APIFY_TOKEN" shopify-app-store-leads-mcp
```

### 3. CLI Usage (Zero Clone via `npx`)

```bash
# Search Shopify email marketing apps with verified developer support emails
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/shopify-app-store-leads-mcp --search "email marketing" --require-email --max-items 5 --markdown

# Pull Built for Shopify apps with free plans + recent 1-2 star pain-point samples
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/shopify-app-store-leads-mcp --categories marketing-and-conversion --built-for-shopify --free-plan --negative-samples --max-items 10

# Harvest recent 1-2 star competitor churn review leads
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/shopify-app-store-leads-mcp --mode reviews --apps klaviyo-email-marketing --ratings 1,2 --max-items 20 --markdown
```

See [`examples/fetch_shopify_app_leads.mjs`](./examples/fetch_shopify_app_leads.mjs) for a programmatic Node.js example.

## Available MCP Tools

| Tool | Description |
| --- | --- |
| `search_shopify_apps` | Discover and enrich Shopify App Store apps by keywords, category slugs, or handles/URLs — returning USD pricing tiers, Built for Shopify status, developer support emails, websites, integrations, optional 1–2★ pain-point samples, and Markdown briefs. |
| `get_shopify_competitor_reviews` | Extract 1–5★ Shopify merchant reviews for competitor apps with store name, country, tenure, developer replies, and automated `churnSignals[]` tags. |

## Transparent Pay-Per-Event Pricing

- **$0.0035 / delivered record** (**$3.50 / 1,000** enriched app profiles or competitor churn reviews).
- **$0.00** on zero results, filtered-out apps, duplicates skipped via `onlyNew: true`, or failed lookups.

## Testing

```bash
npm test
```

## Try Online on Glama

View this server on the [Glama MCP Directory](https://glama.ai/mcp/servers/RilaFish/shopify-app-store-leads-mcp) where you can:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

## Related B2B MCP Servers & Data Tools

| Product | Pricing | Apify Store | GitHub MCP Repo | Hosted MCP |
| --- | --- | --- | --- | --- |
| **US Federal Contracts & Grants MCP (SAM.gov + Grants.gov)** | `$2.50 / 1K opportunities` | [Apify Store](https://apify.com/rilafish/us-federal-contracts-grants-mcp) | [GitHub](https://github.com/RilaFish/us-federal-contracts-grants-mcp) | `https://mcp.apify.com/?actors=rilafish/us-federal-contracts-grants-mcp` |
| **Apple Podcasts Leads & Host Emails MCP** | `$4.00 / 1K verified leads` | [Apify Store](https://apify.com/rilafish/apple-podcasts-leads-mcp) | [GitHub](https://github.com/RilaFish/apple-podcasts-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/apple-podcasts-leads-mcp` |
| **UK Companies House KYB, Directors & Beneficial Owners MCP** | `$3.00 / 1K enriched companies` | [Apify Store](https://apify.com/rilafish/uk-companies-house-leads-mcp) | [GitHub](https://github.com/RilaFish/uk-companies-house-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/uk-companies-house-leads-mcp` |
| **Shopify App Store Scraper — Pricing, Emails & Reviews MCP** | `$3.50 / 1K records` | [Apify Store](https://apify.com/rilafish/shopify-app-store-leads-mcp) | [GitHub](https://github.com/RilaFish/shopify-app-store-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/shopify-app-store-leads-mcp` |
| **Academic Research, PubMed, arXiv & OpenAlex Papers MCP** | `$2.00 / 1K papers` | [Apify Store](https://apify.com/rilafish/academic-research-papers-mcp) | [GitHub](https://github.com/RilaFish/academic-research-papers-mcp) | `https://mcp.apify.com/?actors=rilafish/academic-research-papers-mcp` |
| **Google Patents & Prior-Art Claims MCP** | `$5.00 / 1K patents` | [Apify Store](https://apify.com/rilafish/google-patents-prior-art-mcp) | [GitHub](https://github.com/RilaFish/google-patents-prior-art-mcp) | `https://mcp.apify.com/?actors=rilafish/google-patents-prior-art-mcp` |
| **SEC Form D Startup Funding & VC Deal Leads MCP** | `$4.00 / 1K filings` | [Apify Store](https://apify.com/rilafish/sec-form-d-funding-leads-mcp) | [GitHub](https://github.com/RilaFish/sec-form-d-funding-leads-mcp) | `https://mcp.apify.com/?tools=rilafish/sec-form-d-funding-leads-mcp` |

Explore all 7 RilaFish MCP servers and the interactive 1-click MCP config generator at **[rilafish.github.io](https://rilafish.github.io/)**.

## Links & License

- **GitHub Repository:** <https://github.com/RilaFish/shopify-app-store-leads-mcp>
- **Glama Directory:** <https://glama.ai/mcp/servers/RilaFish/shopify-app-store-leads-mcp>
- **Apify Store Actor:** <https://apify.com/rilafish/shopify-app-store-leads-mcp>
- **Hosted MCP Endpoint:** `https://mcp.apify.com/?actors=rilafish/shopify-app-store-leads-mcp`
- **License:** MIT — see [`LICENSE`](./LICENSE).
