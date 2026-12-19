
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    LoaderCircle,
} from "lucide-react";

import api from "../../services/api";
import SEO from "../../components/SEO/SEO";
import seoConfig from "../../config/seo.config";

import "./ServiceDetails.css";

// ==========================================
// SEO UTILITY FUNCTIONS
// ==========================================

const getAbsoluteUrl = (value) => {
    if (!value || typeof value !== "string") {
        return null;
    }

    try {
        const url = new URL(value, seoConfig.siteUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
};

const cleanText = (value) => {
    if (typeof value !== "string") {
        return "";
    }

    return value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
};

const truncateDescription = (value, maxLength = 160) => {
    const text = cleanText(value);

    if (text.length <= maxLength) {
        return text;
    }

    const shortened = text.slice(0, maxLength - 3);
    const lastSpace = shortened.lastIndexOf(" ");

    return `${
        lastSpace > 0
            ? shortened.slice(0, lastSpace)
            : shortened
    }...`;
};

const getGalleryImage = (item) => {
    return typeof item === "string"
        ? item
        : item?.url || item?.image || "";
};

const normalizeArray = (value) => {
    return Array.isArray(value)
        ? value.filter(Boolean)
        : [];
};

// ==========================================
// SERVICE DETAILS COMPONENT
// ==========================================

function ServiceDetails() {
    const { slug } = useParams();

    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState(false);

    // ==========================================
    // FETCH SERVICE
    // ==========================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchService = async () => {
            setLoading(true);
            setError("");
            setNotFound(false);
            setService(null);

            try {
                const response = await api.get(
                    `/services/${encodeURIComponent(slug)}`,
                    {
                        signal: controller.signal,
                    }
                );

                if (controller.signal.aborted) {
                    return;
                }

                const result = response.data?.data;

                const serviceData =
                    result?.service ||
                    result ||
                    response.data?.service ||
                    null;

                setService(serviceData);

                if (!serviceData) {
                    setNotFound(true);
                }

            } catch (err) {
                if (controller.signal.aborted) {
                    return;
                }

                console.error("Service detail error:", err);

                const isNotFound =
                    err.response?.status === 404;

                setNotFound(isNotFound);

                setError(
                    isNotFound
                        ? "This service is not available."
                        : err.response?.data?.message ||
                          "Unable to load this service."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchService();

        return () => {
            controller.abort();
        };

    }, [slug]);

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {
        return (
            <main
                className="service-detail-loading"
                role="status"
                aria-live="polite"
            >
                <SEO
                    title="Loading Service"
                    description="Explore professional architectural and interior design services by ARQ DEZINES."
                />

                <LoaderCircle
                    className="service-detail-spinner"
                    aria-hidden="true"
                />

                <p>Loading service details...</p>
            </main>
        );
    }

    // ==========================================
    // ERROR / NOT FOUND
    // ==========================================

    if (error || !service) {
        return (
            <main className="service-detail-error">

                <SEO
                    title={
                        notFound
                            ? "Service Not Found"
                            : "Service Unavailable"
                    }
                    description="The requested architectural or interior design service is currently unavailable."
                    noIndex={notFound}
                />

                <h1>
                    {notFound
                        ? "Service Not Found"
                        : "Service Unavailable"}
                </h1>

                <p>
                    {error || "This service is not available."}
                </p>

                <Link to="/services">
                    Back to Services
                </Link>

            </main>
        );
    }

    // ==========================================
    // NORMALIZE SERVICE DATA
    // ==========================================

    const deliverables = normalizeArray(
        service.deliverables
    );

    const offerings = normalizeArray(
        service.offerings
    );

    const gallery = normalizeArray(
        service.gallery
    ).filter((item) => getGalleryImage(item));

    const process = normalizeArray(
        service.process
    );

    const faqs = normalizeArray(
        service.faqs
    ).filter(
        (item) =>
            cleanText(item.question) &&
            cleanText(item.answer)
    );

    // ==========================================
    // DYNAMIC SEO CONFIGURATION
    // ==========================================

    const seoTitle =
        cleanText(service.title) ||
        "Professional Design Services";

    const serviceSlug = service.slug || slug;

    const serviceUrl = new URL(
        `/services/${encodeURIComponent(serviceSlug)}`,
        seoConfig.siteUrl
    ).href;

    const rawDescription =
        cleanText(service.shortDescription) ||
        cleanText(service.description) ||
        `Discover ${seoTitle} by ARQ DEZINES. Professional architecture and interior design solutions tailored to your space and requirements.`;

    const seoDescription =
        truncateDescription(rawDescription);

    const coverImageUrl =
        getAbsoluteUrl(service.coverImage);

    const seoImage =
        coverImageUrl ||
        seoConfig.defaultImage;

    const seoImageAlt =
        `${seoTitle} - ARQ DEZINES`;

    // ==========================================
    // SERVICE IMAGE STRUCTURED DATA
    // ==========================================

    const serviceImages = [
        coverImageUrl,

        ...gallery.map((item) =>
            getAbsoluteUrl(getGalleryImage(item))
        ),

        ...deliverables.map((item) =>
            getAbsoluteUrl(item.image)
        ),

        ...offerings.map((item) =>
            getAbsoluteUrl(item.image)
        ),

    ].filter(Boolean);

    const uniqueServiceImages = [
        ...new Set(serviceImages),
    ];

    // ==========================================
    // SERVICE OFFER CATALOG
    // ==========================================

    const offerCatalogItems = offerings
        .filter((item) => cleanText(item.title))
        .map((item) => ({
            "@type": "Offer",

            itemOffered: {
                "@type": "Service",

                name: cleanText(item.title),

                ...(cleanText(item.description) && {
                    description: cleanText(
                        item.description
                    ),
                }),

                provider: {
                    "@id": seoConfig.organizationId,
                },
            },
        }));

    // ==========================================
    // SERVICE STRUCTURED DATA
    // ==========================================

    const serviceStructuredData = {
        "@context": "https://schema.org",

        "@graph": [

            // SERVICE SCHEMA

            {
                "@type": "Service",
                "@id": `${serviceUrl}#service`,

                name: seoTitle,
                serviceType: seoTitle,

                description:
                    cleanText(service.description) ||
                    rawDescription,

                url: serviceUrl,

                provider: {
                    "@id": seoConfig.organizationId,
                },

                ...(uniqueServiceImages.length > 0 && {
                    image: uniqueServiceImages,
                }),

                ...(offerCatalogItems.length > 0 && {
                    hasOfferCatalog: {
                        "@type": "OfferCatalog",

                        name: `${seoTitle} Offerings`,

                        itemListElement:
                            offerCatalogItems,
                    },
                }),
            },

            // WEB PAGE SCHEMA

            {
                "@type": "WebPage",
                "@id": `${serviceUrl}#webpage`,

                url: serviceUrl,

                name: `${seoTitle} | ${seoConfig.siteName}`,

                description: seoDescription,

                inLanguage: seoConfig.language,

                isPartOf: {
                    "@id": seoConfig.websiteId,
                },

                mainEntity: {
                    "@id": `${serviceUrl}#service`,
                },

                breadcrumb: {
                    "@id": `${serviceUrl}#breadcrumb`,
                },

                ...(coverImageUrl && {
                    primaryImageOfPage: {
                        "@type": "ImageObject",

                        url: coverImageUrl,

                        caption: seoImageAlt,
                    },
                }),
            },

            // BREADCRUMB SCHEMA

            {
                "@type": "BreadcrumbList",
                "@id": `${serviceUrl}#breadcrumb`,

                itemListElement: [

                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: `${seoConfig.siteUrl}/`,
                    },

                    {
                        "@type": "ListItem",
                        position: 2,
                        name: "Services",
                        item: `${seoConfig.siteUrl}/services`,
                    },

                    {
                        "@type": "ListItem",
                        position: 3,
                        name: seoTitle,
                        item: serviceUrl,
                    },
                ],
            },
        ],
    };

    // ==========================================
    // SERVICE DETAILS PAGE
    // ==========================================

    return (
        <main className="service-detail-page">

            {/* DYNAMIC SEO */}

            <SEO
                title={seoTitle}
                description={seoDescription}
                image={seoImage}
                imageAlt={seoImageAlt}
                canonical={serviceUrl}
                type="website"
                structuredData={serviceStructuredData}
            />

            {/* HERO */}

            <section className="service-detail-hero">

                <div className="service-detail-hero-content">

                    <Link
                        to="/services"
                        className="service-back-link"
                    >
                        <ArrowLeft size={17} />
                        All Services
                    </Link>

                    <span className="service-detail-eyebrow">
                        OUR SERVICES
                    </span>

                    <h1>{service.title}</h1>

                    <p>
                        {service.shortDescription ||
                            service.description}
                    </p>

                </div>

                {service.coverImage && (

                    <div className="service-detail-cover">

                        <img
                            src={service.coverImage}
                            alt={seoImageAlt}
                            loading="eager"
                            fetchPriority="high"
                        />

                    </div>
                )}

            </section>

            {/* DESCRIPTION */}

            {service.description && (

                <section className="service-detail-description">

                    <span className="service-detail-eyebrow">
                        ABOUT THIS SERVICE
                    </span>

                    <h2>Designed Around Your Vision</h2>

                    <p>{service.description}</p>

                </section>
            )}

            {/* DELIVERABLES */}

            {deliverables.length > 0 && (

                <section className="service-detail-section">

                    <div className="service-detail-heading">

                        <span className="service-detail-eyebrow">
                            WHAT YOU GET
                        </span>

                        <h2>Our Deliverables</h2>

                    </div>

                    <div className="service-deliverables-grid">

                        {deliverables.map((item, index) => (

                            <article
                                className="service-deliverable-card"
                                key={item._id || index}
                            >

                                {item.image && (

                                    <div className="service-deliverable-image">

                                        <img
                                            src={item.image}
                                            alt={`${item.title || seoTitle} - ${seoConfig.siteName}`}
                                            loading="lazy"
                                            decoding="async"
                                        />

                                    </div>
                                )}

                                <div className="service-deliverable-content">

                                    <span>
                                        {String(index + 1).padStart(
                                            2,
                                            "0"
                                        )}
                                    </span>

                                    <h3>{item.title}</h3>

                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}

                                </div>

                            </article>
                        ))}

                    </div>

                </section>
            )}

            {/* OFFERINGS */}

            {offerings.length > 0 && (

                <section className="service-detail-section service-offerings-section">

                    <div className="service-detail-heading">

                        <span className="service-detail-eyebrow">
                            OUR EXPERTISE
                        </span>

                        <h2>What We Offer</h2>

                    </div>

                    <div className="service-offerings-grid">

                        {offerings.map((item, index) => (

                            <article
                                className="service-offering-card"
                                key={item._id || index}
                            >

                                {item.image && (

                                    <img
                                        src={item.image}
                                        alt={`${item.title || seoTitle} - ${seoConfig.siteName}`}
                                        loading="lazy"
                                        decoding="async"
                                    />

                                )}

                                <h3>{item.title}</h3>

                                {item.description && (
                                    <p>{item.description}</p>
                                )}

                            </article>
                        ))}

                    </div>

                </section>
            )}

            {/* PROCESS */}

            {process.length > 0 && (

                <section className="service-detail-section">

                    <div className="service-detail-heading">

                        <span className="service-detail-eyebrow">
                            HOW WE WORK
                        </span>

                        <h2>Our Process</h2>

                    </div>

                    <div className="service-process-list">

                        {process.map((item, index) => (

                            <article
                                className="service-process-item"
                                key={item._id || index}
                            >

                                <span>
                                    {String(index + 1).padStart(
                                        2,
                                        "0"
                                    )}
                                </span>

                                <div>

                                    <h3>{item.title}</h3>

                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}

                                </div>

                            </article>
                        ))}

                    </div>

                </section>
            )}

            {/* GALLERY */}

            {gallery.length > 0 && (

                <section className="service-detail-section">

                    <div className="service-detail-heading">

                        <span className="service-detail-eyebrow">
                            OUR WORK
                        </span>

                        <h2>Project Gallery</h2>

                    </div>

                    <div className="service-detail-gallery">

                        {gallery.map((item, index) => {

                            const imageUrl =
                                getGalleryImage(item);

                            const imageAlt =
                                typeof item === "string"
                                    ? `${seoTitle} - Gallery Image ${index + 1}`
                                    : item.alt ||
                                      `${seoTitle} - Gallery Image ${index + 1}`;

                            return (

                                <div
                                    className="service-gallery-image"
                                    key={item?._id || `${imageUrl}-${index}`}
                                >

                                    <img
                                        src={imageUrl}
                                        alt={imageAlt}
                                        loading="lazy"
                                        decoding="async"
                                    />

                                </div>
                            );
                        })}

                    </div>

                </section>
            )}

            {/* FAQ */}

            {faqs.length > 0 && (

                <section className="service-detail-section service-faq-section">

                    <div className="service-detail-heading">

                        <span className="service-detail-eyebrow">
                            COMMON QUESTIONS
                        </span>

                        <h2>Frequently Asked Questions</h2>

                    </div>

                    <div className="service-faq-list">

                        {faqs.map((item, index) => (

                            <article
                                className="service-faq-item"
                                key={item._id || index}
                            >

                                <h3>{item.question}</h3>

                                <p>{item.answer}</p>

                            </article>
                        ))}

                    </div>

                </section>
            )}

            {/* CONTACT CTA */}

            <section className="service-detail-cta">

                <span className="service-detail-eyebrow">
                    LET'S CREATE SOMETHING BEAUTIFUL
                </span>

                <h2>Have a Project in Mind?</h2>

                <p>
                    Tell us about your vision. Let's discuss how we can
                    bring your ideas to life.
                </p>

                <Link
                    to={`/contact?service=${encodeURIComponent(serviceSlug)}`}
                    className="service-cta-link"
                >

                    Get in Touch

                    <ArrowRight size={18} />

                </Link>

            </section>

        </main>
    );
}

export default ServiceDetails;
