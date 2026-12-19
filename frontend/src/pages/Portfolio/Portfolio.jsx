import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import SEO from "../../components/SEO/SEO";
import api from "../../services/api";

import "./Portfolio.css";

const SITE_URL = "https://arqdezines.in";
const PAGE_URL = `${SITE_URL}/portfolio`;

const categories = [
    "All Projects",
    "Residential",
    "Commercial",
    "Hospitality",
];

const getProjectsFromResponse = (response) => {
    const data = response?.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.projects)) return data.projects;
    if (Array.isArray(data?.items)) return data.items;

    return [];
};

const Portfolio = () => {
    const [activeCategory, setActiveCategory] = useState("All Projects");
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    /* =========================================
       FETCH PROJECTS
    ========================================= */

    useEffect(() => {
        const controller = new AbortController();

        const fetchProjects = async () => {
            setLoading(true);
            setError("");

            try {
                const params = {
                    page: 1,
                    limit: 100,
                };

                if (activeCategory !== "All Projects") {
                    params.category = activeCategory;
                }

                const response = await api.get("/projects", {
                    params,
                    signal: controller.signal,
                });

                if (!controller.signal.aborted) {
                    setProjects(getProjectsFromResponse(response));
                }
            } catch (err) {
                if (controller.signal.aborted) return;

                setProjects([]);

                setError(
                    err.response?.data?.message ||
                    "Unable to load projects. Please try again."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProjects();

        return () => controller.abort();

    }, [activeCategory, retryCount]);

    const handleCategoryChange = (category) => {
        setActiveCategory(category);
    };

    /* =========================================
       SEO CONFIGURATION
    ========================================= */

    const seoTitle =
        "Architecture & Interior Design Portfolio";

    const seoDescription =
        "Explore the architecture and interior design portfolio of ARQ DEZINES, featuring thoughtfully designed residential, commercial and hospitality spaces in India.";

    /* =========================================
       STRUCTURED DATA
    ========================================= */

    const itemList = projects
        .filter((project) => project.slug && project.title)
        .map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${PAGE_URL}/${encodeURIComponent(project.slug)}`,
            name: project.title,
        }));

    const showItemList =
        !loading &&
        !error &&
        activeCategory === "All Projects" &&
        itemList.length > 0;

    const structuredData = {
        "@context": "https://schema.org",

        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": `${PAGE_URL}#webpage`,
                url: PAGE_URL,

                name: `${seoTitle} | ARQ DEZINES`,
                description: seoDescription,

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

                ...(showItemList && {
                    mainEntity: {
                        "@id": `${PAGE_URL}#projects`,
                    },
                }),
            },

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
                        name: "Portfolio",
                        item: PAGE_URL,
                    },
                ],
            },

            ...(showItemList
                ? [
                    {
                        "@type": "ItemList",
                        "@id": `${PAGE_URL}#projects`,
                        name: "ARQ DEZINES Project Portfolio",
                        numberOfItems: itemList.length,
                        itemListElement: itemList,
                    },
                ]
                : []),
        ],
    };

    return (
        <main className="portfolio-page">

            {/* SEARCH ENGINE OPTIMIZATION */}

            <SEO
                title={seoTitle}
                description={seoDescription}
                canonical={PAGE_URL}
                image={`${SITE_URL}/og-image.jpg`}
                imageAlt="ARQ DEZINES Architecture and Interior Design Portfolio"
                type="website"
                structuredData={structuredData}
            />

            {/* PORTFOLIO HERO */}

            <section className="portfolio-hero container">
                <span className="eyebrow">
                    OUR PORTFOLIO / 2024—2026
                </span>

                <div className="portfolio-hero-content">
                    <h1>
                        Selected <span>Works.</span>
                    </h1>

                    <p>
                        A collection of thoughtfully designed spaces,
                        created with attention to detail, material
                        and timeless aesthetics.
                    </p>
                </div>

                <div className="portfolio-count">
                    <span>OUR CREATIVE JOURNEY</span>

                    <span aria-live="polite">
                        {loading
                            ? "LOADING..."
                            : error
                                ? "UNAVAILABLE"
                                : `${projects.length} PROJECTS`}
                    </span>
                </div>
            </section>

            {/* PROJECT GALLERY */}

            <section
                className="portfolio-gallery container"
                aria-label="Architecture and interior design projects"
                aria-busy={loading}
            >

                {/* CATEGORY FILTERS */}

                <div
                    className="portfolio-filters"
                    role="group"
                    aria-label="Filter projects by category"
                >
                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category}
                            className={
                                activeCategory === category
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() =>
                                handleCategoryChange(category)
                            }
                            aria-pressed={
                                activeCategory === category
                            }
                            disabled={loading}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* LOADING */}

                {loading && (
                    <div
                        className="portfolio-state"
                        role="status"
                    >
                        <p>Loading projects...</p>
                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div
                        className="portfolio-state portfolio-error"
                        role="alert"
                    >
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetryCount((previous) => previous + 1)
                            }
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* PROJECT GRID */}

                {!loading &&
                    !error &&
                    projects.length > 0 && (
                        <div className="portfolio-grid">

                            {projects.map((project, index) => (
                                <Link
                                    to={`/portfolio/${encodeURIComponent(
                                        project.slug
                                    )}`}
                                    className="portfolio-card"
                                    key={project._id || project.slug}
                                    aria-label={`View ${project.title} project`}
                                >
                                    <div className="portfolio-image">

                                        {project.coverImage ? (
                                            <img
                                                src={project.coverImage}
                                                alt={[
                                                    project.title,
                                                    project.category,
                                                    project.location,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" - ")}
                                                loading={
                                                    index < 2
                                                        ? "eager"
                                                        : "lazy"
                                                }
                                                decoding="async"
                                            />
                                        ) : (
                                            <div className="portfolio-image-placeholder">
                                                <span>
                                                    {project.title}
                                                </span>
                                            </div>
                                        )}

                                        <div
                                            className="portfolio-overlay"
                                            aria-hidden="true"
                                        >
                                            <span>VIEW PROJECT</span>

                                            <ArrowUpRight size={22} />
                                        </div>
                                    </div>

                                    <div className="portfolio-card-info">
                                        <div>
                                            <h3>
                                                {project.title}
                                            </h3>

                                            <p>
                                                {project.category}

                                                {project.location
                                                    ? ` / ${project.location}`
                                                    : ""}
                                            </p>
                                        </div>

                                        <span className="project-year">
                                            {project.year || ""}
                                        </span>
                                    </div>
                                </Link>
                            ))}

                        </div>
                    )}

                {/* EMPTY STATE */}

                {!loading &&
                    !error &&
                    projects.length === 0 && (
                        <div
                            className="portfolio-state"
                            role="status"
                        >
                            <p>
                                No projects found in this category.
                            </p>
                        </div>
                    )}

            </section>
        </main>
    );
};

export default Portfolio;