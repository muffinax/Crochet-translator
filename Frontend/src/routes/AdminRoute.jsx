import { PATHS } from "../constants/paths";
import { Navigate, Outlet } from "react-router-dom";
import { useUserProfile } from "../context/UserProfileContext";

export default function AdminRoute() {
    const { user, isAdmin, loading } = useUserProfile();

    if (loading) return null;

    if (!user || !isAdmin) {
        return <Navigate to={PATHS.HOME} replace />;
    }

    return <Outlet />;
}