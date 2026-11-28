import { useState } from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <nav className="navbar">

            <div className="logo">
                Caffee Shagaf
            </div>

            <button
                className="menu-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
            >
                {menuOpen ? '✕' : '☰'}
            </button>

            <ul className={menuOpen ? 'nav-links active' : 'nav-links'}>
                <li>
                    <Link to="/" onClick={closeMenu}>Home</Link>
                </li>

                <li>
                    <Link to="/menu" onClick={closeMenu}>Menu</Link>
                </li>

                <li>
                    <Link to="/cart" onClick={closeMenu}>Cart</Link>
                </li>
            </ul>

        </nav>
    );
}

export default Navbar;