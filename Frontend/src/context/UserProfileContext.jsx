"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchUserProfile } from "../services/userProfiles";
import { logout, isLoginInProgress } from "../services/auth";
import useUser from "../services/useUser";

const UserProfileContext = createContext(null);
export default UserProfileContext;

export const UserProfileProvider = ({ children }) => {
    const { user, loading: userLoading } = useUser();
    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(false);

    const loadProfile = useCallback(async () => {
        if (!user?.uid) {
            setProfile(null);
            setLoadingProfile(false);
            return;
        }

        if (!isLoginInProgress()) {
            setLoadingProfile(true);
        }

        try {
            const data = await fetchUserProfile(user.uid);
            if (data?.blocked === true) {
                setProfile(null);
                if (!isLoginInProgress()) {
                    await logout();
                }
                return;
            }
            setProfile(data);
        } catch (err) {
            console.error("Failed to load user profile:", err);
            setProfile(null);
        } finally {
            setLoadingProfile(false);
        }
    }, [user?.uid]);

    useEffect(() => {
        if (userLoading) return;
        loadProfile();
    }, [userLoading, loadProfile]);

    const isAdmin = Boolean(profile?.admin === true);
    const isBlocked = Boolean(profile?.blocked === true);
    const name = profile?.name;

    return (
        <UserProfileContext.Provider
            value={{
                user,
                profile,
                name,
                isAdmin,
                isBlocked,
                loadingProfile,
                loading: userLoading || loadingProfile,
                refreshProfile: loadProfile,
            }}
        >
            {children}
        </UserProfileContext.Provider>
    );
};

export const useUserProfile = () => {
    const ctx = useContext(UserProfileContext);
    if (!ctx) {
        throw new Error("useUserProfile have to be in UserProfileProvider.");
    }
    return ctx;
};