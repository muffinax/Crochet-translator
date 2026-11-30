import { PATHS } from "../constants/paths";
import { Navigate, Outlet } from "react-router-dom";
import { useUserProfile } from "../context/UserProfileContext";

export default function ProtectedRoute({ requireUser = true }) {
    const { user, isAdmin, loading } = useUserProfile();

    if (loading) return null;

    if (isAdmin) return <Navigate to={PATHS.ADMIN_PANEL} replace />;
    if (requireUser && !user) return <Navigate to={PATHS.LOGIN} replace />;

    return <Outlet />;
}