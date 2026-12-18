
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import api from "../../services/api";
import "./ProjectDetails.css";

const ProjectDetails = () => {
    const { slug } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProject = async () => {
            setLoading(true);
            setError("");
            setProject(null);

            try {
                const response = await api.get(
                    `/projects/${encodeURIComponent(slug)}`
                );

                setProject(response.data?.data || null);
            } catch (err) {
                setError(
                    err.response?.status === 404
                        ? "Project not found or is no longer available."
                        : err.response?.data?.message ||
                          "Unable to load project details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [slug]);

    if (loading) {
        return (
            <main className="project-details-page">
                <div className="project-details-state">
                    Loading project...
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="project-details-page">
                <div className="project-details-state">
                    <h1>Project Unavailable</h1>
                    <p>{error || "This project could not be found."}</p>
                    <Link to="/portfolio" className="project-back-link">
                        <ArrowLeft size={16} />
                        Back to Portfolio
                    </Link>
                </div>
            </main>
        );
    }

    const gallery = (project.gallery || []).filter(
        (image) => image.url
    );

    const hasCoverImage = Boolean(project.coverImage);

    return (
        <main className="project-details-page">

            {/* PROJECT INTRO */}

            <section className="project-details-hero container">

                <Link to="/portfolio" className="project-back-link">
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
                        {project.location || "Location not specified"}
                    </p>
                </div>

                <div className="project-details-meta">
                    <div>
                        <span>CATEGORY</span>
                        <strong>{project.category}</strong>
                    </div>

                    <div>
                        <span>LOCATION</span>
                        <strong>{project.location || "—"}</strong>
                    </div>

                    <div>
                        <span>YEAR</span>
                        <strong>{project.year || "—"}</strong>
                    </div>
                </div>

            </section>

            {/* COVER IMAGE */}

            {hasCoverImage && (
                <section className="project-details-cover container">
                    <img
                        src={project.coverImage}
                        alt={project.title}
                    />
                </section>
            )}

            {/* PROJECT DESCRIPTION */}

            {(project.description || project.designConcept) && (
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
                                key={`${image.publicId || image.url}-${index}`}
                            >
                                <img
                                    src={image.url}
                                    alt={
                                        image.alt ||
                                        `${project.title} - Image ${index + 1}`
                                    }
                                    loading="lazy"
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
                        {project.materials.map((material, index) => (
                            <span key={`${material}-${index}`}>
                                {material}
                            </span>
                        ))}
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

                <Link to="/portfolio" className="project-explore-link">
                    View All Projects
                    <ArrowUpRight size={18} />
                </Link>
            </section>

        </main>
    );
};

export default ProjectDetails;
