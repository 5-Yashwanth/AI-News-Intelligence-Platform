import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import PreferenceService from "../services/PreferenceService";
import "../styles/Preferences.css";

const CATEGORY_OPTIONS = [
    { name: "aiMl", label: "AI & ML", desc: "Models, LLMs, and breakthroughs" },
    { name: "software", label: "Software", desc: "Dev tools, cloud, and engineering" },
    { name: "indiaNews", label: "India News", desc: "Top national and tech updates" },
    { name: "bigTech", label: "Big Tech & Startups", desc: "Funding, launches, and strategy" },
    { name: "worldBusiness", label: "World & Business", desc: "Global markets and economy" },
    { name: "sportsMovies", label: "Sports & Movies", desc: "Entertainment and scores" }
];

function Preferences() {
    const [preferences, setPreferences] = useState({
        aiMl: true,
        software: true,
        indiaNews: true,
        bigTech: true,
        worldBusiness: true,
        sportsMovies: true
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        loadPreferences();
    }, []);

    const loadPreferences = async () => {
        try {
            setLoading(true);
            const data = await PreferenceService.getPreferences();
            setPreferences(data);
        } catch (error) {
            console.error("Failed to load preferences:", error);
            setIsError(true);
            setMessage("Failed to load preferences.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (name) => {
        setPreferences((prev) => ({
            ...prev,
            [name]: !prev[name]
        }));
    };

    const setAll = (value) => {
        const updated = { ...preferences };
        CATEGORY_OPTIONS.forEach(({ name }) => {
            updated[name] = value;
        });
        setPreferences(updated);
    };

    const savePreferences = async () => {
        try {
            setSaving(true);
            setIsError(false);
            await PreferenceService.updatePreferences(preferences);
            setMessage("Preferences saved successfully!");
            setTimeout(() => setMessage(""), 3000);
        } catch (error) {
            console.error("Failed to save preferences:", error);
            setIsError(true);
            setMessage("Failed to save preferences.");
        } finally {
            setSaving(false);
        }
    };

    const selectedCount = CATEGORY_OPTIONS.filter(
        ({ name }) => preferences[name] === true
    ).length;

    return (
        <>
            <Sidebar />

            <div className="preferences-page">
                <Navbar />

                <div className="preferences-header">
                    <div>
                        <h1>⚙️ News Preferences</h1>
                        <p>Choose the categories you want in your personalized feed.</p>
                    </div>

                    <div className="preferences-actions">
                        <button
                            type="button"
                            className="pref-secondary-btn"
                            onClick={() => setAll(true)}
                        >
                            Select All
                        </button>
                        <button
                            type="button"
                            className="pref-secondary-btn"
                            onClick={() => setAll(false)}
                        >
                            Clear
                        </button>
                    </div>
                </div>

                <div className="pref-count-badge">
                    {selectedCount} of {CATEGORY_OPTIONS.length} categories selected
                </div>

                {loading ? (
                    <div className="pref-status">Loading preferences...</div>
                ) : (
                    <>
                        <div className="preferences-container">
                            {CATEGORY_OPTIONS.map(({ name, label, desc }) => {
                                const checked = Boolean(preferences[name]);
                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        className={
                                            checked ? "pref-card active" : "pref-card"
                                        }
                                        onClick={() => handleChange(name)}
                                    >
                                        <div className="pref-card-text">
                                            <strong>{label}</strong>
                                            <span>{desc}</span>
                                        </div>

                                        <span
                                            className={
                                                checked
                                                    ? "toggle-switch on"
                                                    : "toggle-switch"
                                            }
                                        >
                                            <span className="toggle-knob" />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pref-save-row">
                            <button
                                type="button"
                                className="pref-save-btn"
                                onClick={savePreferences}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Preferences"}
                            </button>

                            {message && (
                                <span
                                    className={
                                        isError ? "pref-msg error" : "pref-msg success"
                                    }
                                >
                                    {message}
                                </span>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

export default Preferences;