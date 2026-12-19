
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import api from "../../services/api";
import SEO from "../../components/SEO/SEO";
import seoConfig from "../../config/seo.config";

import "./ProjectDetails.css";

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

// ==========================================
// PROJECT DETAILS COMPONENT
// ==========================================

const ProjectDetails = () => {
    const { slug } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState(false);

    // ==========================================
    // FETCH PROJECT
    // ==========================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchProject = async () => {
            setLoading(true);
            setError("");
            setNotFound(false);
            setProject(null);

            try {
                const response = await api.get(
                    `/projects/${encodeURIComponent(slug)}`,
                    {
                        signal: controller.signal,
                    }
                );

                if (controller.signal.aborted) {
                    return;
                }

                const projectData = response.data?.data || null;

                setProject(projectData);

                if (!projectData) {
                    setNotFound(true);
                }
            } catch (err) {
                if (controller.signal.aborted) {
                    return;
                }

                const isNotFound =
                    err.response?.status === 404;

                setNotFound(isNotFound);

                setError(
                    isNotFound
                        ? "Project not found or is no longer available."
                        : err.response?.data?.message ||
                          "Unable to load project details."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProject();

        return () => {
            controller.abort();
        };
    }, [slug]);

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {
        return (
            <main className="project-details-page">

                <SEO
                    title="Loading Project"
                    description="Explore architectural and interior design projects by ARQ DEZINES."
                />

                <div
                    className="project-details-state"
                    role="status"
                    aria-live="polite"
                >
                    Loading project...
                </div>

            </main>
        );
    }

    // ==========================================
    // ERROR / PROJECT NOT FOUND
    // ==========================================

    if (error || !project) {
        return (
            <main className="project-details-page">

                <SEO
                    title={
                        notFound
                            ? "Project Not Found"
                            : "Project Unavailable"
                    }
                    description="The requested architectural project is currently unavailable."
                    noIndex={notFound}
                />

                <div className="project-details-state">

                    <h1>Project Unavailable</h1>

                    <p>
                        {error ||
                            "This project could not be found."}
                    </p>

                    <Link
                        to="/portfolio"
                        className="project-back-link"
                    >
                        <ArrowLeft size={16} />
                        Back to Portfolio
                    </Link>

                </div>

            </main>
        );
    }

    // ==========================================
    // PROJECT DATA
    // ==========================================

    const gallery = (
        Array.isArray(project.gallery)
            ? project.gallery
            : []
    ).filter(
        (image) => image?.url
    );

    const hasCoverImage = Boolean(project.coverImage);

    // ==========================================
    // DYNAMIC SEO CONFIGURATION
    // ==========================================

    const seoTitle =
        cleanText(project.title) || "Architectural Project";

    const projectUrl = new URL(
        `/portfolio/${encodeURIComponent(
            project.slug || slug
        )}`,
        seoConfig.siteUrl
    ).href;

    const fallbackDescription = `Explore ${seoTitle}, ${
        project.category
            ? `a ${project.category} design project`
            : "an architectural design project"
    }${
        project.location
            ? ` in ${project.location}`
            : ""
    } by ARQ DEZINES.`;

    const rawDescription =
        cleanText(project.description) ||
        cleanText(project.designConcept) ||
        fallbackDescription;

    const seoDescription =
        truncateDescription(rawDescription);

    const seoImage =
        getAbsoluteUrl(project.coverImage) ||
        seoConfig.defaultImage;

    const seoImageAlt = `${seoTitle} - ${
        project.category || "Architectural Design"
    }${
        project.location
            ? ` in ${project.location}`
            : ""
    }`;

    // ==========================================
    // PROJECT IMAGE STRUCTURED DATA
    // ==========================================

    const projectImages = [
        getAbsoluteUrl(project.coverImage),

        ...gallery.map((image) =>
            getAbsoluteUrl(image.url)
        ),
    ].filter(Boolean);

    const uniqueProjectImages = [
        ...new Set(projectImages),
    ];

    // ==========================================
    // PROJECT STRUCTURED DATA
    // ==========================================

    const projectStructuredData = {
        "@context": "https://schema.org",

        "@graph": [

            // CREATIVE WORK

            {
                "@type": "CreativeWork",
                "@id": `${projectUrl}#project`,

                name: seoTitle,
                description: rawDescription,
                url: projectUrl,

                ...(project.category && {
                    genre: project.category,
                }),

                ...(project.location && {
                    contentLocation: {
                        "@type": "Place",
                        name: project.location,
                    },
                }),

                ...(uniqueProjectImages.length > 0 && {
                    image: uniqueProjectImages,
                }),

                creator: {
                    "@id": seoConfig.organizationId,
                },

                inLanguage: seoConfig.language,
            },

            // WEB PAGE

            {
                "@type": "WebPage",
                "@id": `${projectUrl}#webpage`,

                url: projectUrl,

                name: `${seoTitle} | ${seoConfig.siteName}`,

                description: seoDescription,

                inLanguage: seoConfig.language,

                isPartOf: {
                    "@id": seoConfig.websiteId,
                },

                mainEntity: {
                    "@id": `${projectUrl}#project`,
                },

                breadcrumb: {
                    "@id": `${projectUrl}#breadcrumb`,
                },

                ...(getAbsoluteUrl(project.coverImage) && {
                    primaryImageOfPage: {
                        "@type": "ImageObject",
                        url: seoImage,
                        caption: seoImageAlt,
                    },
                }),
            },

            // BREADCRUMB LIST

            {
                "@type": "BreadcrumbList",
                "@id": `${projectUrl}#breadcrumb`,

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
                        name: "Portfolio",
                        item: `${seoConfig.siteUrl}/portfolio`,
                    },
                    {
                        "@type": "ListItem",
                        position: 3,
                        name: seoTitle,
                        item: projectUrl,
                    },
                ],
            },
        ],
    };

    // ==========================================
    // PROJECT DETAILS PAGE
    // ==========================================

    return (
        <main className="project-details-page">

            {/* DYNAMIC SEO */}

            <SEO
                title={seoTitle}
                description={seoDescription}
                image={seoImage}
                imageAlt={seoImageAlt}
                canonical={projectUrl}
                type="website"
                structuredData={projectStructuredData}
            />

            {/* PROJECT INTRO */}

            <section className="project-details-hero container">

                <Link
                    to="/portfolio"
                    className="project-back-link"
                >
                    <ArrowLeft size={16} />
                    Back to Portfolio
                </Link>

                <div className="project-details-heading">

                    <div>
                        <span className="eyebrow">
                            {project.category} / PROJECT
                        </span>

                        <h1>{project.title}</h1>
                    </div>

                    <p className="project-details-location">
                        {project.location ||
                            "Location not specified"}
                    </p>

                </div>

                <div className="project-details-meta">

                    <div>
                        <span>CATEGORY</span>
                        <strong>{project.category}</strong>
                    </div>

                    <div>
                        <span>LOCATION</span>
                        <strong>
                            {project.location || "—"}
                        </strong>
                    </div>

                    <div>
                        <span>YEAR</span>
                        <strong>
                            {project.year || "—"}
                        </strong>
                    </div>

                </div>

            </section>

            {/* COVER IMAGE */}

            {hasCoverImage && (
                <section className="project-details-cover container">

                    <img
                        src={project.coverImage}
                        alt={seoImageAlt}
                        loading="eager"
                        fetchPriority="high"
                    />

                </section>
            )}

            {/* PROJECT DESCRIPTION */}

            {(project.description ||
                project.designConcept) && (

                <section className="project-details-content container">

                    {project.description && (

                        <div className="project-description">

                            <span className="eyebrow">
                                ABOUT THE PROJECT
                            </span>

                            <h2>Designed with Purpose.</h2>

                            <p>{project.description}</p>

                        </div>
                    )}

                    {project.designConcept && (

                        <div className="project-concept">

                            <span className="eyebrow">
                                DESIGN APPROACH
                            </span>

                            <h2>Design Concept</h2>

                            <p>{project.designConcept}</p>

                        </div>
                    )}

                </section>
            )}

            {/* IMAGE GALLERY */}

            {gallery.length > 0 && (

                <section className="project-details-gallery container">

                    <div className="project-gallery-heading">

                        <span className="eyebrow">
                            PROJECT GALLERY
                        </span>

                        <h2>Inside the Space.</h2>

                    </div>

                    <div className="project-gallery-grid">

                        {gallery.map((image, index) => (

                            <div
                                className="project-gallery-item"
                                key={`${
                                    image.publicId || image.url
                                }-${index}`}
                            >

                                <img
                                    src={image.url}
                                    alt={
                                        image.alt ||
                                        `${seoTitle} - ${
                                            project.category ||
                                            "Design"
                                        } Gallery Image ${index + 1}`
                                    }
                                    loading="lazy"
                                    decoding="async"
                                />

                            </div>

                        ))}

                    </div>

                </section>
            )}

            {/* MATERIALS */}

            {project.materials?.length > 0 && (

                <section className="project-details-materials container">

                    <div>

                        <span className="eyebrow">
                            MATERIAL PALETTE
                        </span>

                        <h2>Materials & Finishes.</h2>

                    </div>

                    <div className="project-material-list">

                        {project.materials.map(
                            (material, index) => (

                                <span
                                    key={`${material}-${index}`}
                                >
                                    {material}
                                </span>

                            )
                        )}

                    </div>

                </section>
            )}

            {/* BOTTOM NAVIGATION */}

            <section className="project-details-bottom container">

                <div>

                    <span className="eyebrow">
                        EXPLORE MORE
                    </span>

                    <h2>Discover More Projects.</h2>

                </div>

                <Link
                    to="/portfolio"
                    className="project-explore-link"
                >
                    View All Projects
                    <ArrowUpRight size={18} />
                </Link>

            </section>

        </main>
    );
};

export default ProjectDetails;
