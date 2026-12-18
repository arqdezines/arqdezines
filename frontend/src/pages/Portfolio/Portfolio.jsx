
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import api from "../../services/api";
import "./Portfolio.css";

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

    const fetchProjects = useCallback(async (selectedCategory) => {
        setLoading(true);
        setError("");

        try {
            const params = {
                page: 1,
                limit: 100,
            };

            if (selectedCategory !== "All Projects") {
                params.category = selectedCategory;
            }

            const response = await api.get("/projects", { params });

            setProjects(getProjectsFromResponse(response));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load projects. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProjects(activeCategory);
    }, [activeCategory, fetchProjects]);

    const handleCategoryChange = (category) => {
        setActiveCategory(category);
    };

    return (
        <main className="portfolio-page">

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
                    <span>
                        {loading ? "LOADING..." : `${projects.length} PROJECTS`}
                    </span>
                </div>
            </section>

            {/* PROJECT GALLERY */}

            <section className="portfolio-gallery container">

                {/* CATEGORY FILTERS */}

                <div className="portfolio-filters">
                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category}
                            className={
                                activeCategory === category
                                    ? "filter-btn active"
                                    : "filter-btn"
                            }
                            onClick={() => handleCategoryChange(category)}
                            disabled={loading}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* LOADING */}

                {loading && (
                    <div className="portfolio-state">
                        <p>Loading projects...</p>
                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="portfolio-state portfolio-error">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => fetchProjects(activeCategory)}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* PROJECT GRID */}

                {!loading && !error && projects.length > 0 && (
                    <div className="portfolio-grid">
                        {projects.map((project) => (
                            <Link
                                to={`/portfolio/${project.slug}`}
                                className="portfolio-card"
                                key={project._id}
                            >
                                <div className="portfolio-image">
                                    {project.coverImage ? (
                                        <img
                                            src={project.coverImage}
                                            alt={project.title}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="portfolio-image-placeholder">
                                            <span>{project.title}</span>
                                        </div>
                                    )}

                                    <div className="portfolio-overlay">
                                        <span>VIEW PROJECT</span>
                                        <ArrowUpRight size={22} />
                                    </div>
                                </div>

                                <div className="portfolio-card-info">
                                    <div>
                                        <h3>{project.title}</h3>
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

                {!loading && !error && projects.length === 0 && (
                    <div className="portfolio-state">
                        <p>No projects found in this category.</p>
                    </div>
                )}

            </section>
        </main>
    );
};

export default Portfolio;
