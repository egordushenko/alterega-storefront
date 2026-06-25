import type { MetadataRoute } from "next";

import { getRobotsConfig } from "../lib/siteSeo";

export default function robots(): MetadataRoute.Robots {
  return getRobotsConfig();
}
