import React from "react";
import "./patternView.css";

const formatDate = (createdAt) => {
    const date = createdAt?.toDate?.() ?? (createdAt instanceof Date ? createdAt : null);
    return date ? date.toLocaleDateString("pl-PL") : "—";
};

export default function PatternView({ patternViewTemp }) {
    const { title, imageUrl, createdAt } = patternViewTemp;

    return (
        <div className="pattern-view">
            <div className="pattern-viev-picture">
                {imageUrl ? (
                    <img src={imageUrl} alt={title || "Pattern cover"} />
                ) : (
                    <span>No image</span>
                )}
            </div>
            <div className="pattern-viev-name">{title || "—"}</div>
            <div className="pattern-viev-date">{formatDate(createdAt)}</div>
        </div>
    );
}