
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./InteriorExperience.css";

gsap.registerPlugin(ScrollTrigger);

const scenes = [
    "/images/interior/scene-01.webp",
    "/images/interior/scene-02.webp",
    "/images/interior/scene-03.webp",
    "/images/interior/scene-04.webp",
];

const InteriorExperience = () => {
    const sectionRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const frames = gsap.utils.toArray(".interior-frame");

            gsap.set(frames.slice(1), {
                autoAlpha: 0,
            });

            const timeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top top",
                    end: "+=400%",
                    pin: true,
                    scrub: 1,
                    anticipatePin: 1,
                },
            });

            frames.forEach((frame, index) => {
                gsap.set(frame, {
                    scale: 1.08,
                });

                timeline.to(
                    frame,
                    {
                        scale: 1,
                        duration: 1,
                        ease: "none",
                    },
                    index
                );

                if (index < frames.length - 1) {
                    timeline.to(
                        frame,
                        {
                            autoAlpha: 0,
                            duration: 0.35,
                        },
                        index + 0.8
                    );

                    timeline.to(
                        frames[index + 1],
                        {
                            autoAlpha: 1,
                            duration: 0.35,
                        },
                        index + 0.8
                    );
                }
            });

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            className="interior-experience"
            ref={sectionRef}
        >
            <div className="interior-visual">

                {scenes.map((scene, index) => (
                    <div
                        className="interior-frame"
                        key={scene}
                    >
                        <img
                            src={scene}
                            alt={`Luxury interior design view ${index + 1}`}
                        />
                    </div>
                ))}

                <div className="interior-overlay" />

                <div className="interior-content">
                    <span className="interior-eyebrow">
                        01 / INTERIOR DESIGN STUDIO
                    </span>

                    <h2>
                        A cinematic journey
                        <br />
                        through <span>the space.</span>
                    </h2>

                    <p>
                        We bring timeless interiors to life through
                        thoughtful design, refined materials and
                        architectural excellence.
                    </p>

                    <Link
                        to="/portfolio"
                        className="interior-button"
                    >
                        Explore This Project
                        <ArrowUpRight size={17} />
                    </Link>
                </div>

                <div className="interior-counter">
                    <span>SCROLL TO EXPLORE</span>
                    <span>01 — 04</span>
                </div>

            </div>
        </section>
    );
};

export default InteriorExperience;
