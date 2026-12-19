import Project from "../models/Project.js";
import Service from "../models/Service.js";

/* =========================================
   WEBSITE CONFIGURATION
========================================= */

const SITE_URL = (
    process.env.SITE_URL || "https://arqdezines.in"
).replace(/\/+$/, "");

/* =========================================
   STATIC PUBLIC PAGES
========================================= */

const staticPages = [
    "/",
    "/about",
    "/portfolio",
    "/services",
    "/contact",
];

/* =========================================
   XML ESCAPE UTILITY
========================================= */

const escapeXml = (value) => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
};

/* =========================================
   DATE FORMATTER
========================================= */

const formatLastModified = (date) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return null;
    }

    return parsedDate.toISOString();
};

/* =========================================
   XML URL GENERATOR
========================================= */

const generateUrlEntry = ({ url, lastmod }) => {
    return `
    <url>
        <loc>${escapeXml(url)}</loc>
        ${
            lastmod
                ? `<lastmod>${escapeXml(lastmod)}</lastmod>`
                : ""
        }
    </url>`;
};

/* =========================================
   GENERATE DYNAMIC XML SITEMAP
========================================= */

export const getSitemap = async (req, res, next) => {
    try {

        /* FETCH PUBLISHED CONTENT */

        const [projects, services] = await Promise.all([
            Project.find({
                isPublished: true,
            })
                .select("slug updatedAt publishedAt createdAt -_id")
                .sort({ slug: 1 })
                .lean(),

            Service.find({
                isPublished: true,
            })
                .select("slug updatedAt publishedAt createdAt -_id")
                .sort({ slug: 1 })
                .lean(),
        ]);

        /* STATIC PAGE URLS */

        const staticUrls = staticPages.map((path) => ({
            url: `${SITE_URL}${path}`,
            lastmod: null,
        }));

        /* DYNAMIC PROJECT URLS */

        const projectUrls = projects
            .filter((project) => project.slug)
            .map((project) => ({
                url: `${SITE_URL}/portfolio/${encodeURIComponent(
                    project.slug
                )}`,

                lastmod: formatLastModified(
                    project.updatedAt ||
                    project.publishedAt ||
                    project.createdAt
                ),
            }));

        /* DYNAMIC SERVICE URLS */

        const serviceUrls = services
            .filter((service) => service.slug)
            .map((service) => ({
                url: `${SITE_URL}/services/${encodeURIComponent(
                    service.slug
                )}`,

                lastmod: formatLastModified(
                    service.updatedAt ||
                    service.publishedAt ||
                    service.createdAt
                ),
            }));

        /* COMBINE ALL PUBLIC URLS */

        const allUrls = [
            ...staticUrls,
            ...projectUrls,
            ...serviceUrls,
        ];

        /* REMOVE DUPLICATE URLS */

        const uniqueUrls = [
            ...new Map(
                allUrls.map((entry) => [
                    entry.url,
                    entry,
                ])
            ).values(),
        ];

        /* GENERATE XML DOCUMENT */

        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map(generateUrlEntry).join("\n")}
</urlset>`;

        /* RESPONSE HEADERS */

        res.set({
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
        });

        return res.status(200).send(sitemap);

    } catch (error) {
        console.error(
            "Sitemap generation failed:",
            error.message
        );

        next(error);
    }
};