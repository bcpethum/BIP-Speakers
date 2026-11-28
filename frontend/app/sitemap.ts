import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://bipspeakers.example", lastModified: new Date() },
    { url: "https://bipspeakers.example/shop", lastModified: new Date() },
  ];
}
