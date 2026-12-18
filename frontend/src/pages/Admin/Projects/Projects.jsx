
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    Eye,
    EyeOff,
    Trash2,
    FolderOpen,
    Plus,
    Pencil,
} from "lucide-react";

import api from "../../../services/api";
import ProjectForm from "../ProjectForm/ProjectForm.jsx";
import "./Projects.css";

const getProjectsFromResponse = (response) => {
    const data = response?.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.projects)) return data.projects;
    if (Array.isArray(data?.items)) return data.items;

    return [];
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [status, setStatus] = useState("All");
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const fetchProjects = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/projects/admin/all");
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
        fetchProjects();
    }, [fetchProjects]);

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                project.title?.toLowerCase().includes(searchText) ||
                project.location?.toLowerCase().includes(searchText) ||
                project.slug?.toLowerCase().includes(searchText);

            const matchesCategory =
                category === "All" || project.category === category;

            const matchesStatus =
                status === "All" ||
                (status === "Published" && project.isPublished) ||
                (status === "Draft" && !project.isPublished);

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [projects, search, category, status]);

    const openAddForm = () => {
        setEditingProject(null);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const openEditForm = (project) => {
        setEditingProject(project);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingProject(null);
    };

    const handleSaveProject = async (payload) => {
        try {
            if (editingProject) {
                const response = await api.patch(
                    `/projects/${editingProject._id}`,
                    payload
                );

                const updatedProject = response.data?.data;

                if (updatedProject) {
                    setProjects((current) =>
                        current.map((item) =>
                            item._id === editingProject._id
                                ? updatedProject
                                : item
                        )
                    );
                } else {
                    await fetchProjects();
                }

                setMessage("Project updated successfully.");
            } else {
                const response = await api.post("/projects", payload);
                const newProject = response.data?.data;

                if (newProject?._id) {
                    setProjects((current) => [newProject, ...current]);
                } else {
                    await fetchProjects();
                }

                setMessage("Project created successfully.");
            }

            closeForm();
        } catch (err) {
            throw err;
        }
    };

    const handlePublishToggle = async (project) => {
        setActionId(project._id);
        setError("");
        setMessage("");

        try {
            const response = await api.patch(
                `/projects/${project._id}/publish`,
                { isPublished: !project.isPublished }
            );

            const updatedProject = response.data?.data;

            if (updatedProject) {
                setProjects((current) =>
                    current.map((item) =>
                        item._id === project._id ? updatedProject : item
                    )
                );
            } else {
                await fetchProjects();
            }

            setMessage(
                !project.isPublished
                    ? "Project published successfully."
                    : "Project unpublished successfully."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update project status."
            );
        } finally {
            setActionId(null);
        }
    };

    const handleDelete = async (project) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${project.title}"?`
        );

        if (!confirmed) return;

        setActionId(project._id);
        setError("");
        setMessage("");

        try {
            await api.delete(`/projects/${project._id}`);

            setProjects((current) =>
                current.filter((item) => item._id !== project._id)
            );

            setMessage("Project deleted successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete project."
            );
        } finally {
            setActionId(null);
        }
    };

    return (
        <section className="projects-page">
            <div className="projects-heading">
                <div>
                    <span className="projects-eyebrow">
                        CONTENT MANAGEMENT
                    </span>
                    <h1>Projects</h1>
                    <p>Manage your studio's portfolio projects.</p>
                </div>

                <div className="projects-heading-actions">
                    <button
                        type="button"
                        className="projects-refresh-btn"
                        onClick={fetchProjects}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className="projects-add-btn"
                        onClick={openAddForm}
                    >
                        <Plus size={17} />
                        Add New Project
                    </button>
                </div>
            </div>

            <div className="projects-summary">
                <div className="projects-summary-icon">
                    <FolderOpen size={21} />
                </div>
                <div>
                    <span>Total Projects</span>
                    <strong>{projects.length}</strong>
                </div>
            </div>

            <div className="projects-toolbar">
                <div className="projects-search">
                    <Search size={17} />
                    <input
                        type="search"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Filter by category"
                >
                    <option value="All">All Categories</option>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Hospitality">Hospitality</option>
                </select>

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    aria-label="Filter by status"
                >
                    <option value="All">All Status</option>
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                </select>
            </div>

            {message && (
                <div className="projects-message projects-message-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="projects-message projects-message-error">
                    {error}
                </div>
            )}

            <div className="projects-table-wrapper">
                {loading ? (
                    <div className="projects-state">
                        Loading projects...
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div className="projects-state">
                        <FolderOpen size={30} />
                        <h3>No projects found</h3>
                        <p>
                            {projects.length === 0
                                ? "Your projects will appear here once you add them."
                                : "Try changing your search or filters."}
                        </p>
                    </div>
                ) : (
                    <table className="projects-table">
                        <thead>
                            <tr>
                                <th>PROJECT</th>
                                <th>CATEGORY</th>
                                <th>LOCATION</th>
                                <th>YEAR</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredProjects.map((project) => (
                                <tr key={project._id}>
                                    <td>
                                        <div className="project-name-cell">
                                            {project.coverImage ? (
                                                <img
                                                    src={project.coverImage}
                                                    alt={project.title}
                                                />
                                            ) : (
                                                <div className="project-image-placeholder">
                                                    <FolderOpen size={19} />
                                                </div>
                                            )}

                                            <div>
                                                <strong>{project.title}</strong>
                                                <small>{project.slug}</small>
                                            </div>
                                        </div>
                                    </td>

                                    <td>{project.category}</td>
                                    <td>{project.location || "—"}</td>
                                    <td>{project.year || "—"}</td>

                                    <td>
                                        <span
                                            className={`project-status ${
                                                project.isPublished
                                                    ? "is-published"
                                                    : "is-draft"
                                            }`}
                                        >
                                            {project.isPublished
                                                ? "Published"
                                                : "Draft"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="project-actions">
                                            <button
                                                type="button"
                                                className="project-action-btn"
                                                title="Edit project"
                                                onClick={() =>
                                                    openEditForm(project)
                                                }
                                                disabled={actionId === project._id}
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                className="project-action-btn"
                                                title={
                                                    project.isPublished
                                                        ? "Unpublish project"
                                                        : "Publish project"
                                                }
                                                onClick={() =>
                                                    handlePublishToggle(project)
                                                }
                                                disabled={actionId === project._id}
                                            >
                                                {project.isPublished ? (
                                                    <EyeOff size={17} />
                                                ) : (
                                                    <Eye size={17} />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                className="project-action-btn project-delete-btn"
                                                title="Delete project"
                                                onClick={() =>
                                                    handleDelete(project)
                                                }
                                                disabled={actionId === project._id}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="projects-footer">
                Showing {filteredProjects.length} of {projects.length} projects
            </div>

            {showForm && (
                <ProjectForm
                    project={editingProject}
                    onClose={closeForm}
                    onSubmit={handleSaveProject}
                />
            )}
        </section>
    );
};

export default Projects;
