import { Link } from "react-router-dom";
import { usePatterns } from "../../context/PatternsContext";
import PatternView from "../../components/patternView/patternView";
import { PATHS } from "../../constants/paths";
import "./Saved.css";

const toMillis = (createdAt) =>
    createdAt?.toMillis?.() ?? createdAt?.getTime?.() ?? Number.MAX_SAFE_INTEGER;

const Saved = () => {
    const { patterns, loadingPatterns, maxPatterns } = usePatterns();

    if (loadingPatterns) {
        return (
            <div className="saved-page">
                <h1>Saved Instructions</h1>
                <p>Loading...</p>
            </div>
        );
    }

    const sorted = [...patterns].sort(
        (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
    );

    return (
        <div className="saved-page">
            <div className="saved-header">
                <h1>Saved Instructions</h1>
                {patterns.length > 0 && (
                    <span className="saved-counter">
                        {patterns.length} / {maxPatterns}
                    </span>
                )}
            </div>

            {patterns.length === 0 ? (
                <div className="saved-empty">
                    <p>You don't have any saved instructions yet.</p>
                    <Link to={PATHS.HOME} className="btn btn-primary">
                        Create your first one
                    </Link>
                </div>
            ) : (
                <div className="saved-grid">
                    {sorted.map((pattern) => (
                        <Link
                            key={pattern.id}
                            to={`/saved/${pattern.id}`}
                            className="saved-item"
                        >
                            <PatternView patternViewTemp={pattern} />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Saved;