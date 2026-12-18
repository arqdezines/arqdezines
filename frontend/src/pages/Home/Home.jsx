import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./Home.css";
import InteriorExperience from
    "../../components/InteriorExperience/InteriorExperience";

const Home = () => {
    return (
        <main>
            <section className="hero container">
                <div className="hero-content">
                    <span className="eyebrow">
                        INTERIOR DESIGN STUDIO
                    </span>

                    <h1>
                        Spaces that
                        <br />
                        tell <span>stories.</span>
                    </h1>

                    <p>
                        Creating timeless interiors through thoughtful
                        design, refined materials and meaningful details.
                    </p>

                    <Link to="/portfolio" className="hero-button">
                        Explore Our Projects
                        <ArrowUpRight size={17} />
                    </Link>
                </div>

                <div className="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
                        alt="Modern luxury interior living room"
                    />

                    <div className="image-caption">
                        <span>01 / FEATURED INTERIOR</span>
                        <span>CONTEMPORARY LIVING</span>
                    </div>
                </div>
            </section>
            <InteriorExperience />

            <section className="intro-section container">
                <div className="section-label">
                    <span>01</span>
                    <span>OUR APPROACH</span>
                </div>

                <div className="intro-content">
                    <h2>
                        Designing spaces with
                        <br />
                        purpose and <span>personality.</span>
                    </h2>

                    <p>
                        We believe great interiors are more than beautiful
                        spaces. They reflect the people who live and work
                        in them. Every project begins with an idea and
                        becomes a thoughtful experience.
                    </p>
                </div>
            </section>

            <section className="featured-section container">
                <div className="section-heading">
                    <div>
                        <span className="eyebrow">OUR SELECTED WORK</span>
                        <h2>Featured Projects</h2>
                    </div>

                    <Link to="/portfolio">
                        View All Projects <ArrowUpRight size={16} />
                    </Link>
                </div>

                <div className="featured-grid">
                    <article className="featured-card">
                        <img
                            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
                            alt="Contemporary residential interior"
                        />
                        <div className="project-info">
                            <div>
                                <h3>The Modern Residence</h3>
                                <p>Residential · Patna</p>
                            </div>
                            <ArrowUpRight size={20} />
                        </div>
                    </article>

                    <article className="featured-card">
                        <img
                            src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85"
                            alt="Minimal luxury interior"
                        />
                        <div className="project-info">
                            <div>
                                <h3>Quiet Luxury</h3>
                                <p>Residential · Bihar</p>
                            </div>
                            <ArrowUpRight size={20} />
                        </div>
                    </article>
                </div>
            </section>

            <section className="contact-cta container">
                <span className="eyebrow">HAVE A PROJECT IN MIND?</span>
                <h2>
                    Let's create something
                    <br />
                    <span>meaningful.</span>
                </h2>
                <Link to="/contact" className="hero-button">
                    Start a Conversation
                    <ArrowUpRight size={17} />
                </Link>
            </section>
        </main>
    );
};

export default Home;