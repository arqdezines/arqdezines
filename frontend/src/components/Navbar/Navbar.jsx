import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
    return (
        <header className="navbar">
            <div className="container navbar-inner">

                <Link to="/" className="brand">
                    A R Q DEZINES<span>.</span>
                </Link>

                <nav className="nav-links">
                    <NavLink to="/">Home</NavLink>
                    <NavLink to="/portfolio">Projects</NavLink>
                    <NavLink to="/about">About</NavLink>
                    <NavLink to="/services">Services</NavLink>
                </nav>

                <Link to="/contact" className="nav-contact">
                    Let's Talk <span>↗</span>
                </Link>

            </div>
        </header>
    );
};

export default Navbar;