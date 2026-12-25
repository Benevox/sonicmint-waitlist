import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The pages are prerendered and never revalidated, so they can be served from the build.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
