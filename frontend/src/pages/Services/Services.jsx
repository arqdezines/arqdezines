import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";

import SEO from "../../components/SEO/SEO";
import api from "../../services/api";

import "./Services.css";

const SITE_URL = "https://arqdezines.in";
const PAGE_URL = `${SITE_URL}/services`;

const SEO_TITLE = "Architecture & Interior Design Services";

const SEO_DESCRIPTION =
    "Explore professional architecture and interior design services by ARQ DEZINES, including architectural planning, residential and commercial interiors, space planning, technical drawings and 3D visualization.";

/* =========================================
   RESPONSE HANDLER
========================================= */

const getServicesFromResponse = (response) => {
    const data = response?.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.services)) return data.services;
    if (Array.isArray(data?.items)) return data.items;

    if (Array.isArray(response?.data?.services)) {
        return response.data.services;
    }

    return [];
};

/* =========================================
   DESCRIPTION FORMATTER
========================================= */

const cleanDescription = (description = "") => {
    return String(description)
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
};

/* =========================================
   SERVICES COMPONENT
========================================= */

function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    /* =========================================
       FETCH SERVICES
    ========================================= */

    useEffect(() => {
        const controller = new AbortController();

        const fetchServices = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/services", {
                    signal: controller.signal,
                });

                if (!controller.signal.aborted) {
                    setServices(
                        getServicesFromResponse(response)
                    );
                }
            } catch (err) {
                if (controller.signal.aborted) return;

                console.error("Services fetch error:", err);

                setServices([]);

                setError(
                    err.response?.data?.message ||
                    "Unable to load services. Please try again later."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchServices();

        return () => controller.abort();

    }, [retryCount]);

    /* =========================================
       DYNAMIC SERVICE STRUCTURED DATA
    ========================================= */

    const validServices = services.filter(
        (service) => service.slug && service.title
    );

    const serviceOffers = validServices.map((service) => {
        const serviceUrl =
            `${PAGE_URL}/${encodeURIComponent(service.slug)}`;

        const description = cleanDescription(
            service.shortDescription ||
            service.description ||
            ""
        );

        return {
            "@type": "Offer",

            itemOffered: {
                "@type": "Service",
                "@id": `${serviceUrl}#service`,

                name: service.title,

                url: serviceUrl,

                ...(description && {
                    description,
                }),

                ...(service.coverImage && {
                    image: service.coverImage,
                }),

                serviceType: service.title,

                provider: {
                    "@id": `${SITE_URL}/#organization`,
                },

                areaServed: {
                    "@type": "Country",
                    name: "India",
                },
            },
        };
    });

    const showOfferCatalog =
        !loading &&
        !error &&
        serviceOffers.length > 0;

    /* =========================================
       PAGE STRUCTURED DATA
    ========================================= */

    const structuredData = {
        "@context": "https://schema.org",

        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": `${PAGE_URL}#webpage`,

                url: PAGE_URL,

                name: `${SEO_TITLE} | ARQ DEZINES`,

                description: SEO_DESCRIPTION,

                inLanguage: "en-IN",

                isPartOf: {
                    "@id": `${SITE_URL}/#website`,
                },

                publisher: {
                    "@id": `${SITE_URL}/#organization`,
                },

                breadcrumb: {
                    "@id": `${PAGE_URL}#breadcrumb`,
                },

                ...(showOfferCatalog && {
                    mainEntity: {
                        "@id": `${PAGE_URL}#catalog`,
                    },
                }),
            },

            /* BREADCRUMBS */

            {
                "@type": "BreadcrumbList",
                "@id": `${PAGE_URL}#breadcrumb`,

                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: `${SITE_URL}/`,
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name: "Services",
                        item: PAGE_URL,
                    },
                ],
            },

            /* DYNAMIC OFFER CATALOG */

            ...(showOfferCatalog
                ? [
                    {
                        "@type": "OfferCatalog",
                        "@id": `${PAGE_URL}#catalog`,

                        name: "ARQ DEZINES Design Services",

                        url: PAGE_URL,

                        numberOfItems: serviceOffers.length,

                        itemListElement: serviceOffers,
                    },
                ]
                : []),
        ],
    };

    /* =========================================
       RENDER PAGE
    ========================================= */

    return (
        <main className="services-page">

            {/* SEARCH ENGINE OPTIMIZATION */}

            <SEO
                title={SEO_TITLE}
                description={SEO_DESCRIPTION}
                canonical={PAGE_URL}
                image={`${SITE_URL}/og-image.jpg`}
                imageAlt="ARQ DEZINES Architecture and Interior Design Services"
                type="website"
                structuredData={structuredData}
            />

            {/* HERO SECTION */}

            <section className="services-hero">

                <span className="services-eyebrow">
                    WHAT WE DO
                </span>

                <h1>
                    Thoughtful Design.
                    <br />
                    Exceptional Spaces.
                </h1>

                <p>
                    From architectural planning to detailed interior
                    design, we create spaces that balance aesthetics,
                    functionality and your lifestyle.
                </p>

            </section>

            {/* SERVICES SECTION */}

            <section
                className="services-list-section"
                aria-label="Architecture and interior design services"
                aria-busy={loading}
            >

                <div className="services-section-heading">

                    <span className="services-eyebrow">
                        OUR EXPERTISE
                    </span>

                    <h2>Services We Offer</h2>

                </div>

                {/* LOADING STATE */}

                {loading && (
                    <div
                        className="services-loading"
                        role="status"
                    >
                        <LoaderCircle
                            className="services-spinner"
                            aria-hidden="true"
                        />

                        <p>Loading our services...</p>

                    </div>
                )}

                {/* ERROR STATE */}

                {!loading && error && (
                    <div
                        className="services-message"
                        role="alert"
                    >

                        <h2>Something went wrong</h2>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="services-retry-btn"
                            onClick={() =>
                                setRetryCount(
                                    (previous) => previous + 1
                                )
                            }
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* EMPTY STATE */}

                {!loading &&
                    !error &&
                    validServices.length === 0 && (

                        <div
                            className="services-message"
                            role="status"
                        >

                            <h2>Services Coming Soon</h2>

                            <p>
                                We are currently updating our services.
                            </p>

                        </div>
                    )}

                {/* SERVICES GRID */}

                {!loading &&
                    !error &&
                    validServices.length > 0 && (

                        <div className="services-grid">

                            {validServices.map((service, index) => (

                                <article
                                    className="service-card"
                                    key={service._id || service.slug}
                                >

                                    {/* SERVICE IMAGE */}

                                    <div className="service-card-image">

                                        {service.coverImage ? (

                                            <img
                                                src={service.coverImage}
                                                alt={`${service.title} by ARQ DEZINES`}
                                                loading={
                                                    index < 3
                                                        ? "eager"
                                                        : "lazy"
                                                }
                                                decoding="async"
                                            />

                                        ) : (

                                            <div className="service-image-placeholder">
                                                No Image Available
                                            </div>

                                        )}

                                    </div>

                                    {/* SERVICE CONTENT */}

                                    <div className="service-card-content">

                                        <span
                                            className="service-card-number"
                                            aria-hidden="true"
                                        >
                                            {String(index + 1).padStart(
                                                2,
                                                "0"
                                            )}
                                        </span>

                                        <h3>{service.title}</h3>

                                        <p>
                                            {service.shortDescription ||
                                                service.description}
                                        </p>

                                        <Link
                                            to={`/services/${encodeURIComponent(
                                                service.slug
                                            )}`}
                                            className="service-card-link"
                                            aria-label={`Explore ${service.title}`}
                                        >

                                            Explore Service

                                            <ArrowRight
                                                size={18}
                                                aria-hidden="true"
                                            />

                                        </Link>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

            </section>

        </main>
    );
}

export default Services;