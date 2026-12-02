"use client";

import React, { useState, useEffect, useCallback } from "react";
import { fetchAllUsers, updateUserProfile } from "../../services/userProfiles";
import { useUserProfile } from "../../context/UserProfileContext";
import FormField from "../../components/formfield/FormField";
import UserRow from "../../components/userRow/UserRow";
import Toast from "../../components/toast/Toast";
import "./AdminPanel.css";

export default function AdminPanel() {
    const { user: currentUser, refreshProfile, name } = useUserProfile();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [toast, setToast] = useState(null);

    const [filters, setFilters] = useState({
        unblockedUsers: true,
        blockedUsers: true,
        admins: true,
    });

    const showToast = useCallback((message, type = "success") => {
        setToast({ message, type });
    }, []);

    const closeToast = useCallback(() => {
        setToast(null);
    }, []);

    const refreshUsers = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            setUsers(await fetchAllUsers());
        } catch (err) {
            console.error("Failed to fetch users:", err);
            setError("Failed to load users list.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshUsers();
    }, [refreshUsers]);

    const handleUpdateUser = async (userId, patch, userLabel = userId) => {
        setError("");
        try {
            await updateUserProfile(userId, patch);
            if (userId === currentUser?.uid) {
                await refreshProfile();
            }
            await refreshUsers();

            if ("admin" in patch) {
                showToast(
                    patch.admin
                        ? `Granted admin permissions to ${userLabel}.`
                        : `Removed admin permissions from ${userLabel}.`,
                    "success"
                );
            } else if ("blocked" in patch) {
                showToast(
                    patch.blocked
                        ? `User ${userLabel} has been blocked.`
                        : `User ${userLabel} has been unblocked.`,
                    "success"
                );
            } else {
                showToast(`Updated user ${userLabel}.`, "success");
            }
        } catch (err) {
            console.error("Failed to update user:", err);
            setError("Failed to update user.");
            showToast("Failed to update user status.", "error");
            throw err;
        }
    };

    const toggleFilter = (key) => {
        setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const getFilteredUsers = () => {
        const lowerQuery = query.trim().toLowerCase();

        return users.filter((user) => {
            const isAdmin = Boolean(user.admin);
            const isBlocked = Boolean(user.blocked);

            const matchesGroup = isAdmin
                ? filters.admins
                : isBlocked
                ? filters.blockedUsers
                : filters.unblockedUsers;

            const matchesQuery =
                !lowerQuery ||
                user.name?.toLowerCase().includes(lowerQuery) ||
                user.email?.toLowerCase().includes(lowerQuery);

            return matchesGroup && matchesQuery;
        });
    };

    const displayedUsers = getFilteredUsers();

    return (
        <div className="admin-container">
            <div className="admin-title">
                <h1>User list</h1>
                {name && <h2>Welcome {name}!</h2>}
            </div>

            <div className="admin-search">
                <FormField
                    id="user-search"
                    label="Search user:"
                    type="text"
                    placeholder="Search by name or email..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            <div className="admin-filters">
                <label className="filter-option">
                    <input
                        type="checkbox"
                        checked={filters.unblockedUsers}
                        onChange={() => toggleFilter("unblockedUsers")}
                    />
                    <span>Unblocked users</span>
                </label>

                <label className="filter-option">
                    <input
                        type="checkbox"
                        checked={filters.blockedUsers}
                        onChange={() => toggleFilter("blockedUsers")}
                    />
                    <span>Blocked users</span>
                </label>

                <label className="filter-option">
                    <input
                        type="checkbox"
                        checked={filters.admins}
                        onChange={() => toggleFilter("admins")}
                    />
                    <span>Admins</span>
                </label>
            </div>

            {error && <p className="admin-error">{error}</p>}

            <div className="users-table">
                <div className="users-header">
                    <div className="user-cell">ID</div>
                    <div className="user-cell">Name</div>
                    <div className="user-cell">Email</div>
                    <div className="user-cell">Role</div>
                    <div className="user-cell">Blocked</div>
                    <div className="user-cell">Actions</div>
                </div>

                <div className="users-list">
                    {loading ? (
                        <p className="user-cell">Loading users...</p>
                    ) : displayedUsers.length === 0 ? (
                        <p className="user-cell">No users match selected filters.</p>
                    ) : (
                        displayedUsers.map((user) => (
                            <UserRow
                                key={user.id}
                                userTemp={user}
                                onUpdateUser={handleUpdateUser}
                                onNotify={showToast}
                            />
                        ))
                    )}
                </div>
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={closeToast}
                />
            )}
        </div>
    );
}