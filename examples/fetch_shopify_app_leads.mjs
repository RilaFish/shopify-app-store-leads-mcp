/**
 * Example: Programmatically fetch enriched Shopify App Store developer leads
 * and competitor churn reviews via the hosted Apify Actor.
 *
 * Usage:
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node examples/fetch_shopify_app_leads.mjs
 */

import { runApifyActor } from '../bin/cli.mjs';

async function main() {
    // 1. Discover email marketing Shopify apps with verified developer support emails
    const apps = await runApifyActor({
        mode: 'apps',
        searchQueries: ['email marketing'],
        requireSupportEmail: true,
        maxItems: 5,
    });

    console.log(`Fetched ${apps.length} Shopify apps:`);
    for (const app of apps) {
        console.log(
            `- ${app.appName} (${app.rating}/5, ${app.reviewCount} reviews) | Email: ${app.supportEmail} | Website: ${app.developerWebsite}`,
        );
    }

    // 2. Pull recent 1-2 star competitor churn reviews
    const reviews = await runApifyActor({
        mode: 'reviews',
        appHandlesOrUrls: ['klaviyo-email-marketing'],
        reviewRatings: [1, 2],
        reviewSortBy: 'newest',
        maxItems: 5,
    });

    console.log(`\nFetched ${reviews.length} recent competitor churn reviews:`);
    for (const rev of reviews) {
        console.log(
            `- [${rev.rating}★ | ${rev.reviewDate}] ${rev.merchantStoreName} (${rev.merchantCountry}) signals=${JSON.stringify(rev.churnSignals)}`,
        );
    }
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
