import type { MetadataRoute } from "next";

import { getSitemapEntries } from "../lib/siteSeo";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitemapEntries();
}
