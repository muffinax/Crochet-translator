import React, { useState } from "react";
import { useUserProfile } from "../../context/UserProfileContext";
import "./UserRow.css";

export default function UserRow({ userTemp, onUpdateUser, onNotify }) {
    const { user: currentUser } = useUserProfile();
    const [isUpdating, setIsUpdating] = useState(false);

    if (!userTemp) return null;

    const isAdmin = Boolean(userTemp.admin);
    const isBlocked = Boolean(userTemp.blocked);
    const isSelf = currentUser?.uid === userTemp.id;
    const userLabel = userTemp.name || userTemp.email || userTemp.id;

    const disableAdminToggle = isUpdating || isBlocked || (isSelf && isAdmin);
    const disableBlockToggle = isUpdating || isSelf;

    const handleToggleAdmin = async () => {
        if (!onUpdateUser || disableAdminToggle) return;

        const nextAdmin = !isAdmin;
        const confirmMsg = nextAdmin
            ? `Are you sure you want to grant admin permissions to ${userLabel}?`
            : `Are you sure you want to remove admin permissions from ${userLabel}?`;

        if (!window.confirm(confirmMsg)) return;

        setIsUpdating(true);
        try {
            await onUpdateUser(userTemp.id, { admin: nextAdmin }, userLabel);
        } catch {
        } finally {
            setIsUpdating(false);
        }
    };

    const handleToggleBlocked = async () => {
        if (!onUpdateUser || disableBlockToggle) return;

        const nextBlocked = !isBlocked;
        const confirmMsg = nextBlocked
            ? `Are you sure you want to block user ${userLabel}?`
            : `Are you sure you want to unblock user ${userLabel}?`;

        if (!window.confirm(confirmMsg)) return;

        setIsUpdating(true);
        try {
            await onUpdateUser(userTemp.id, { blocked: nextBlocked }, userLabel);
        } catch {
        } finally {
            setIsUpdating(false);
        }
    };

    const handleLockedAdminClick = (e) => {
        if (!disableAdminToggle || isUpdating) return;
        e.preventDefault();
        if (isSelf && isAdmin) {
            onNotify?.("You cannot remove admin permissions from your own account.", "info");
        }
    };

    const handleLockedBlockClick = (e) => {
        if (!isSelf) return;
        e.preventDefault();
        onNotify?.("You cannot change this setting on your own account.", "info");
    };

    return (
        <div className="user-row">
            <div className="user-cell user-id">{userTemp.id}</div>
            <div className="user-cell">{userTemp.name || "—"}</div>
            <div className="user-cell">{userTemp.email}</div>

            <div className="user-cell">{isAdmin ? "Admin" : "User"}</div>

            <div className="user-cell">
                {!isAdmin && (isBlocked ? "Blocked" : "Active")}
            </div>

            <div className="user-cell user-actions">
                {!isBlocked && (
                    <label
                        className="row-switch"
                        title={isSelf && isAdmin ? "disabled" : undefined}
                        onClick={isSelf && isAdmin ? handleLockedAdminClick : undefined}
                    >
                        <input
                            type="checkbox"
                            checked={isAdmin}
                            disabled={disableAdminToggle}
                            onChange={handleToggleAdmin}
                        />
                        <span>Admin</span>
                    </label>
                )}

                {!isAdmin && (
                    <label
                        className="row-switch"
                        title={isSelf ? "disabled" : undefined}
                        onClick={isSelf ? handleLockedBlockClick : undefined}
                    >
                        <input
                            type="checkbox"
                            checked={isBlocked}
                            disabled={disableBlockToggle}
                            onChange={handleToggleBlocked}
                        />
                        <span>Blocked</span>
                    </label>
                )}
            </div>
        </div>
    );
}