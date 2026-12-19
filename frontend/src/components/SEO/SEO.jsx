import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import seoConfig from "../../config/seo.config";

const SEO = ({
    title,
    description,
    image,
    imageAlt,
    canonical,
    type = "website",
    noIndex = false,
    structuredData = null,
}) => {
    const { pathname } = useLocation();

    const pageTitle = title
        ? `${title} | ${seoConfig.siteName}`
        : seoConfig.defaultTitle;

    const pageDescription =
        description || seoConfig.defaultDescription;

    const pageImage = new URL(
        image || seoConfig.defaultImage,
        seoConfig.siteUrl
    ).href;

    const canonicalUrl = new URL(
        canonical || pathname,
        seoConfig.siteUrl
    ).href;

    const pageImageAlt =
        imageAlt || `${seoConfig.siteName} - ${title || "Architecture & Interior Design"}`;

    const robots = noIndex
        ? seoConfig.privateRobots
        : seoConfig.defaultRobots;

    const jsonLd = structuredData
        ? JSON.stringify(structuredData).replace(/</g, "\\u003c")
        : null;

    return (
        <Helmet>
            {/* Primary SEO */}
            <title>{pageTitle}</title>

            <meta
                name="description"
                content={pageDescription}
            />

            <meta
                name="robots"
                content={robots}
            />

            {/* Canonical URL */}
            {!noIndex && (
                <link
                    rel="canonical"
                    href={canonicalUrl}
                />
            )}

            {/* Open Graph */}
            <meta
                property="og:type"
                content={type}
            />

            <meta
                property="og:site_name"
                content={seoConfig.siteName}
            />

            <meta
                property="og:locale"
                content={seoConfig.locale}
            />

            <meta
                property="og:title"
                content={pageTitle}
            />

            <meta
                property="og:description"
                content={pageDescription}
            />

            <meta
                property="og:url"
                content={canonicalUrl}
            />

            <meta
                property="og:image"
                content={pageImage}
            />

            <meta
                property="og:image:alt"
                content={pageImageAlt}
            />

            {/* Twitter / X */}
            <meta
                name="twitter:card"
                content="summary_large_image"
            />

            <meta
                name="twitter:title"
                content={pageTitle}
            />

            <meta
                name="twitter:description"
                content={pageDescription}
            />

            <meta
                name="twitter:image"
                content={pageImage}
            />

            <meta
                name="twitter:image:alt"
                content={pageImageAlt}
            />

            {/* Page-specific structured data */}
            {jsonLd && !noIndex && (
                <script type="application/ld+json">
                    {jsonLd}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;