
import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    DraftingCompass,
    Layers3,
    Ruler,
    Lightbulb,
    PencilRuler,
} from "lucide-react";

import "./About.css";

const expertise = [
    {
        number: "01",
        icon: DraftingCompass,
        title: "Architecture",
        description:
            "Thoughtfully planned architectural spaces that balance functionality, aesthetics and structural clarity.",
    },
    {
        number: "02",
        icon: Layers3,
        title: "Interior Design",
        description:
            "Beautifully composed interiors designed around comfort, personality and everyday living.",
    },
    {
        number: "03",
        icon: Ruler,
        title: "2D Planning",
        description:
            "Detailed floor plans and technical drawings that translate ideas into practical layouts.",
    },
    {
        number: "04",
        icon: Lightbulb,
        title: "3D Visualization",
        description:
            "Realistic visual representations that help you experience your space before it is built.",
    },
];

const process = [
    {
        number: "01",
        title: "Understanding",
        description:
            "We begin by understanding your requirements, lifestyle, preferences, budget and vision.",
    },
    {
        number: "02",
        title: "Planning",
        description:
            "We develop concepts, layouts and design directions that align with your needs.",
    },
    {
        number: "03",
        title: "Design Development",
        description:
            "Ideas are refined into detailed drawings, material selections and visual presentations.",
    },
    {
        number: "04",
        title: "Execution Support",
        description:
            "We support the transition from design documentation to the final execution.",
    },
];

function About() {
    return (
        <main className="about-page">

            {/* Hero Section */}
            <section className="about-hero">
                <div className="about-container">
                    <span className="about-eyebrow">
                        WHO WE ARE
                    </span>

                    <h1>
                        Designing spaces.
                        <br />
                        <span>Creating experiences.</span>
                    </h1>

                    <div className="about-hero-bottom">
                        <p>
                            A R Q DEZINES is an architecture and interior
                            design studio focused on creating thoughtful
                            spaces that bring together functionality,
                            aesthetics and individuality.
                        </p>

                        <span className="about-scroll">
                            SCROLL TO EXPLORE ↓
                        </span>
                    </div>
                </div>
            </section>

            {/* Studio Introduction */}
            <section className="about-intro">
                <div className="about-container about-intro-grid">
                    <div>
                        <span className="about-eyebrow">
                            01 / THE STUDIO
                        </span>

                        <h2>
                            More than just
                            <br />
                            designing spaces.
                        </h2>
                    </div>

                    <div className="about-intro-content">
                        <p className="about-intro-lead">
                            Every space has a story waiting to be designed.
                        </p>

                        <p>
                            At A R Q DEZINES, we approach every project
                            with a clear understanding of the people who
                            will experience it.
                        </p>

                        <p>
                            Our focus is to create environments that are
                            visually refined, functionally efficient and
                            meaningful to the people who use them.
                        </p>

                        <p>
                            From architectural planning to interior
                            detailing and 3D visualization, we bring
                            different aspects of design together to
                            develop a cohesive vision.
                        </p>

                        <Link to="/contact" className="about-text-link">
                            DISCUSS YOUR PROJECT
                            <ArrowUpRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Philosophy */}
            <section className="about-philosophy">
                <div className="about-container">
                    <span className="about-eyebrow">
                        02 / OUR PHILOSOPHY
                    </span>

                    <h2>
                        Good design is not just
                        <br />
                        about how a space <em>looks.</em>
                        <br />
                        It is about how it <em>works.</em>
                    </h2>

                    <div className="about-philosophy-footer">
                        <p>
                            Every design decision should have a purpose.
                            We value thoughtful planning, clean aesthetics,
                            practical solutions and attention to detail.
                        </p>

                        <span>A R Q DEZINES.</span>
                    </div>
                </div>
            </section>

            {/* Expertise */}
            <section className="about-expertise">
                <div className="about-container">
                    <div className="about-section-heading">
                        <div>
                            <span className="about-eyebrow">
                                03 / WHAT WE DO
                            </span>
                            <h2>Our Expertise</h2>
                        </div>

                        <p>
                            A comprehensive approach to transforming
                            ideas into well-designed spaces.
                        </p>
                    </div>

                    <div className="about-expertise-grid">
                        {expertise.map((item) => {
                            const Icon = item.icon;

                            return (
                                <article
                                    className="about-expertise-card"
                                    key={item.number}
                                >
                                    <div className="about-card-top">
                                        <span>{item.number}</span>
                                        <Icon size={27} strokeWidth={1.3} />
                                    </div>

                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Approach */}
            <section className="about-approach">
                <div className="about-container about-approach-grid">
                    <div>
                        <span className="about-eyebrow">
                            04 / OUR APPROACH
                        </span>

                        <h2>
                            Every detail
                            <br />
                            has a purpose.
                        </h2>
                    </div>

                    <div className="about-approach-content">
                        <PencilRuler
                            size={35}
                            strokeWidth={1.2}
                        />

                        <h3>
                            Design with clarity.
                            <br />
                            Build with purpose.
                        </h3>

                        <p>
                            Successful design starts with understanding.
                            Each project is approached through careful
                            research, creative exploration and practical
                            planning.
                        </p>

                        <p>
                            The result is a design that not only looks
                            considered but also responds to the real
                            needs of its users.
                        </p>
                    </div>
                </div>
            </section>

            {/* Process */}
            <section className="about-process">
                <div className="about-container">
                    <div className="about-section-heading">
                        <div>
                            <span className="about-eyebrow">
                                05 / HOW WE WORK
                            </span>
                            <h2>Our Process</h2>
                        </div>

                        <p>
                            A structured approach that takes your project
                            from the first conversation to the final design.
                        </p>
                    </div>

                    <div className="about-process-list">
                        {process.map((item) => (
                            <div
                                className="about-process-item"
                                key={item.number}
                            >
                                <span className="about-process-number">
                                    {item.number}
                                </span>

                                <h3>{item.title}</h3>

                                <p>{item.description}</p>

                                <ArrowUpRight
                                    className="about-process-arrow"
                                    size={20}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="about-cta">
                <div className="about-container about-cta-content">
                    <span className="about-eyebrow">
                        06 / LET'S CREATE SOMETHING
                    </span>

                    <h2>
                        Have a space
                        <br />
                        <em>in mind?</em>
                    </h2>

                    <p>
                        Let's turn your ideas into a thoughtfully
                        designed space.
                    </p>

                    <Link to="/contact" className="about-cta-button">
                        START A CONVERSATION
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
            </section>

        </main>
    );
}

export default About;
