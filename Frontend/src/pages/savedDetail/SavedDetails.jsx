import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { usePatterns } from "../../context/PatternsContext";
import Toast from "../../components/toast/Toast";
import { PATHS } from "../../constants/paths";
import "./SavedDetails.css";

const formatDate = (createdAt) => {
    const date = createdAt?.toDate?.() ?? (createdAt instanceof Date ? createdAt : null);
    return date
        ? date.toLocaleString("pl-PL", { dateStyle: "long", timeStyle: "short" })
        : "—";
};

const SavedDetails = () => {
    const navigate = useNavigate();
    const { patternId } = useParams();
    const { patterns, loadingPatterns, removePattern } = usePatterns();
    const [isDeleting, setIsDeleting] = useState(false);
    const [toast, setToast] = useState(null);

    if (loadingPatterns) {
        return (
            <div className="details-page">
                <p>Loading...</p>
            </div>
        );
    }

    const pattern = patterns.find((p) => p.id === patternId);

    if (!pattern) {
        return (
            <div className="details-page">
                <h1>Instruction not found</h1>
                <Link to={PATHS.SAVED}>Back to saved instructions</Link>
            </div>
        );
    }

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${pattern.title}"? This cannot be undone.`)) return;

        setIsDeleting(true);
        try {
            await removePattern(pattern);
            navigate(PATHS.SAVED, { replace: true });
        } catch (err) {
            console.error("Failed to delete pattern:", err);
            setToast({ message: "Failed to delete instruction.", type: "error" });
            setIsDeleting(false);
        }
    };

    return (
        <div className="details-page">
            <Link to={PATHS.SAVED} className="details-back">← Back</Link>
            <h1>{pattern.title}</h1>

            <div className="details-layout">
                <div className="details-image">
                    {pattern.imageUrl ? (
                        <img src={pattern.imageUrl} alt={pattern.title} />
                    ) : (
                        <span>No image</span>
                    )}
                </div>

                <div className="details-text">{pattern.instructionText}</div>
            </div>

            <div className="details-footer">
                <span className="details-meta">
                    Saved: {formatDate(pattern.createdAt)}
                </span>
            </div>

            <div className="details-footer">
                <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleDelete}
                    disabled={isDeleting}
                >
                    {isDeleting ? "Deleting..." : "Delete"}
                </button>
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
};

export default SavedDetails;