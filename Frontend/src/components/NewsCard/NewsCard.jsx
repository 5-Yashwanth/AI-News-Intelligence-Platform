import "./newscard.css";
import { FaRegBookmark, FaBookmark } from "react-icons/fa";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BookmarkService from "../../services/BookmarkService";
import api from "../../services/api";

function NewsCard({ article, isBookmarked, onBookmarkChange }) {
    const [showSummary, setShowSummary] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [notice, setNotice] = useState("");
    const [bookmarked, setBookmarked] = useState(isBookmarked);

    useEffect(() => {
        setBookmarked(isBookmarked);
    }, [isBookmarked]);

    const showNotice = (msg) => {
        setNotice(msg);
        setTimeout(() => setNotice(""), 2000);
    };

    const toggleBookmark = async () => {
        try {
            if (bookmarked) {
                await BookmarkService.removeBookmark(article.id);
                setBookmarked(false);
                if (onBookmarkChange) onBookmarkChange(article.id, false);
                showNotice("Removed from bookmarks");
            } else {
                await BookmarkService.saveBookmark(article.id);
                setBookmarked(true);
                if (onBookmarkChange) onBookmarkChange(article.id, true);
                showNotice("Saved to bookmarks");
            }
        } catch (error) {
            console.error("Bookmark operation failed:", error);
            showNotice("Bookmark update failed");
        }
    };

    const sendFeedback = async (type) => {
        try {
            await api.post(`/feedback/${article.id}?type=${type}`, {});
            setFeedback(type);
            showNotice(
                type === "LIKE"
                    ? "Thanks for the feedback!"
                    : "We'll show fewer like this"
            );
        } catch (error) {
            console.error("Failed to save feedback:", error);
            showNotice("Failed to save feedback");
        }
    };

    const result = article.sentiment?.toLowerCase() || "";
    const sentimentClass = result.includes("positive")
        ? "positive"
        : result.includes("negative")
        ? "negative"
        : "neutral";
    const sentimentLabel = result.includes("positive")
        ? "Positive"
        : result.includes("negative")
        ? "Negative"
        : "Neutral";

    const formattedDate = article.publishedDate
        ? new Date(article.publishedDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
          })
        : "";

    return (
        <>
            <article className="news-card">
                <div className="news-image-wrap">
                    <img
                        src={
                            article.imageUrl ||
                            "https://placehold.co/600x350/2563eb/ffffff?text=News"
                        }
                        alt={article.title}
                        className="news-image"
                    />

                    {article.category && (
                        <span className="card-category-badge">
                            {article.category}
                        </span>
                    )}

                    <button
                        className={
                            bookmarked ? "bookmark-btn bookmarked" : "bookmark-btn"
                        }
                        onClick={toggleBookmark}
                        title={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
                        aria-label={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
                    >
                        {bookmarked ? <FaBookmark /> : <FaRegBookmark />}
                    </button>
                </div>

                <div className="news-content">
                    <h2 className="card-title">{article.title}</h2>

                    <div className="card-meta-row">
                        <span className="card-source-date">
                            {article.source}
                            {formattedDate && ` · ${formattedDate}`}
                        </span>
                        <span className={`sentiment-pill ${sentimentClass}`}>
                            {sentimentLabel}
                        </span>
                    </div>

                    {article.recommendationReason && (
                        <p className="recommendation-note">
                            ✨ {article.recommendationReason}
                        </p>
                    )}

                    {notice && <div className="card-notice">{notice}</div>}

                    <div className="card-footer">
                        <div className="feedback-icons">
                            <button
                                onClick={() => sendFeedback("LIKE")}
                                className={
                                    feedback === "LIKE"
                                        ? "icon-feedback-btn active-like"
                                        : "icon-feedback-btn"
                                }
                                title="Like"
                                aria-label="Like article"
                            >
                                👍
                            </button>
                            <button
                                onClick={() => sendFeedback("NOT_INTERESTED")}
                                className={
                                    feedback === "NOT_INTERESTED"
                                        ? "icon-feedback-btn active-dislike"
                                        : "icon-feedback-btn"
                                }
                                title="Not Interested"
                                aria-label="Not interested"
                            >
                                👎
                            </button>
                        </div>

                        <div className="card-actions">
                            <button
                                className="summary-btn-outline"
                                onClick={() => setShowSummary(true)}
                            >
                                Summary
                            </button>
                            <Link to={`/news/${article.id}`} className="read-btn-sm">
                                Read →
                            </Link>
                        </div>
                    </div>
                </div>
            </article>

            {showSummary && (
                <div
                    className="summary-modal"
                    onClick={() => setShowSummary(false)}
                >
                    <div
                        className="summary-box"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>🧠 AI Summary</h2>
                        <p>
                            {article.summary ||
                                "No AI summary available for this article."}
                        </p>
                        <button onClick={() => setShowSummary(false)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

export default NewsCard;