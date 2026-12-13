export const pageMeta = (title: string, description: string) => ({
  meta: [
    { title: `${title} — MediGlobe AI` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — MediGlobe AI` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
