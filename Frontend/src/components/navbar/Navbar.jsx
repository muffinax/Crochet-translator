import {Link, useNavigate} from "react-router-dom";
import './Navbar.css';
import { logout } from "../../services/auth";
import { useUserProfile } from "../../context/UserProfileContext";
import { PATHS } from "../../constants/paths";

const Navbar = () => {
    const navigate = useNavigate();
    const { user, isAdmin, loading } = useUserProfile();

    const handleLogout = async () => {
        try {
            await logout();
            navigate(PATHS.HOME, { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };

    if (loading) {
       return <nav className="navbar" />;
    }

    if (user && isAdmin) {
        return (
            <nav className="navbar">
                <div className="navbar-left">
                    <Link to={PATHS.ADMIN_PANEL}>Users</Link>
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
                    <Link to={PATHS.HOME}>Crochet Translator</Link>
                </div>

                <div className="navbar-center">
                    <Link to={PATHS.SAVED}>Saved instructions</Link>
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
                <Link to={PATHS.HOME}>Crochet Translator</Link>
            </div>

            <div className="navbar-center"/>
            
            <div className="navbar-right">
                <Link to={PATHS.REGISTER}>Register</Link>
                <Link to={PATHS.LOGIN}>Log In</Link>
            </div>
        </nav>
    );
}

export default Navbar;