import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DragDropFiles from "../../components/dragdrop/DragDropFiles";
import GeneratedOutput from "../../components/generatedoutput/GeneratedOutput";
import Toast from "../../components/toast/Toast";
import "./Translator.css";
import { PATHS, savedDetailsPath } from "../../constants/paths";
import { useUserProfile } from "../../context/UserProfileContext";
import { usePatterns } from "../../context/PatternsContext";

export default function Translator() {
    const navigate = useNavigate();
    const { user, name } = useUserProfile();
    const { addNewPattern, canAddPattern, maxPatterns } = usePatterns();

    const [file, setFile] = useState(null);
    const [outputText, setOutputText] = useState("");
    const [title, setTitle] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = "info") => {
        setToast({ message, type });
    };

    const handleTranslate = async () => {
        if (!file) {
            showToast("Choose file first", "error");
            return;
        }

        setIsLoading(true);
        setOutputText("");

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://localhost:8000/api/translate", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Translation error.");
            }

            const data = await response.json();

            if (data.status === "success") {
                setOutputText(data.text);
                setTitle(file.name.replace(/\.[^/.]+$/, ""));
                showToast("Translation finished", "success");
            } else {
                throw new Error("Error");
            }
        } catch (error) {
            console.error("API error:", error);
            showToast(error.message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setFile(null);
        setOutputText("");
        setTitle("");
        setIsLoading(false);
        setIsSaving(false);
    };

    const handleSave = async () => {
        if (!user) return;

        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
            showToast("Please enter a title.", "error");
            return;
        }

        if (!canAddPattern) {
            showToast(`You reached the limit of ${maxPatterns} instructions.`, "error");
            return;
        }

        setIsSaving(true);
        try {
            const created = await addNewPattern({
                title: trimmedTitle,
                instructionText: outputText,
                file,
            });
            navigate(savedDetailsPath(created.id));
        } catch (error) {
            console.error("Save failed:", error);
            showToast(error.message || "Failed to save instruction.", "error");
            setIsSaving(false);
        }
    };

    return (
        <div className="translator-container">
            <div className="translator-title">
                <h1>Translator</h1>
                {user && name && <h2>Welcome {name}!</h2>}
            </div>

            <div className="translator-grid">
                <div className="workspace-col">
                    <DragDropFiles
                        file={file}
                        setFile={setFile}
                        accepts="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/bmp"
                        isLocked={isLoading || Boolean(outputText)}
                    />
                </div>

                <div className="workspace-col">
                    <GeneratedOutput outputText={outputText} isLoading={isLoading} />
                </div>
            </div>

            <div className="bottom-actions">
                {file && !outputText && !isLoading && (
                    <button type="button" className="btn btn-primary" onClick={handleTranslate}>
                        Translate chart
                    </button>
                )}

                {!isLoading && outputText && (
                    !user ? (
                        <div className="save-info">
                            To save this instruction, please{""}
                            <Link to={PATHS.REGISTER} className="info-btn">Register</Link>
                            {" "}or{" "}
                            <Link to={PATHS.LOGIN} className="info-btn">Log in</Link>.
                        </div>
                    ) : !canAddPattern ? (
                        <div className="save-info">
                            You reached the limit of {maxPatterns} saved instructions.{" "}
                            <Link to={PATHS.SAVED} className="info-btn">Manage saved</Link>
                        </div>
                    ) : (
                        <form
                            className="save-form"
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSave();
                            }}
                        >
                            <input
                                type="text"
                                className="save-title-input"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Instruction title"
                                maxLength={60}
                                disabled={isSaving}
                                aria-label="Instruction title"
                            />
                            <button type="submit" className="btn btn-success" disabled={isSaving}>
                                {isSaving ? "Saving..." : "Save instruction"}
                            </button>
                        </form>
                    )
                )}

                {(outputText) && (
                    <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={isSaving}>
                        New translation
                    </button>
                )}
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
}