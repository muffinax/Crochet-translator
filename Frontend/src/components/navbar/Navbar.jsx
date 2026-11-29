import {Link, useNavigate} from "react-router-dom";
import './Navbar.css';
import { logout } from "../../services/auth";
import { useUserProfile } from "../../context/UserProfileContext";

const Navbar = () => {
    const navigate = useNavigate();
    const { user, isAdmin, loading } = useUserProfile();

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/", { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };

    if (loading) {
        return (
            <nav className="navbar">
                <div className="navbar-left">
                <Link to="/">Translate</Link>
                </div>
            </nav>
        );
    }

    if (user && isAdmin) {
        return (
            <nav className="navbar">
                <div className="navbar-left">
                    <Link to="/admin-panel">Users</Link>
                </div>

                <div className="navbar-center" />

                <div className="navbar-right">
                    <button type="button" onClick={handleLogout}>
                        Log Out
                    </button>
                </div>
            </nav>
        );
    }

    if (user) {
        return (
            <nav className="navbar">
                <div className="navbar-left">
                    <Link to="/">Translate</Link>
                </div>

                <div className="navbar-center">
                    <Link to="/saved">Saved instructions</Link>
                </div>

                <div className="navbar-right">
                    <button type="button" onClick={handleLogout}>
                        Log Out
                    </button>
                </div>
            </nav>
        );
    }

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <Link to="/">Translate</Link>
            </div>

            <div className="navbar-center"/>
            
            <div className="navbar-right">
                <Link to="/register">Register</Link>
                <Link to="/log-in">Log In</Link>
            </div>
        </nav>
    );
}

export default Navbar;