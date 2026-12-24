import "./NewsCard.css";
import { FaRegBookmark, FaBookmark } from "react-icons/fa";
import { useEffect, useState } from "react";
import BookmarkService from "../../services/BookmarkService";
import ReadingHistoryService from "../../services/ReadingHistoryService";
import axios from "axios";

function NewsCard({
    article,
    isBookmarked,
    onBookmarkChange
}) {
    const [showSummary, setShowSummary] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [bookmarked, setBookmarked] =
        useState(isBookmarked);

    useEffect(() => {
        setBookmarked(isBookmarked);
    }, [isBookmarked]);

    const toggleBookmark = async () => {
        try {
            if (bookmarked) {
                await BookmarkService.removeBookmark(
                    article.id
                );

                setBookmarked(false);

                if (onBookmarkChange) {
                    onBookmarkChange(
                        article.id,
                        false
                    );
                }

                alert("Bookmark Removed!");
            } else {
                await BookmarkService.saveBookmark(
                    article.id
                );

                setBookmarked(true);

                if (onBookmarkChange) {
                    onBookmarkChange(
                        article.id,
                        true
                    );
                }

                alert("Bookmark Saved!");
            }
        } catch (error) {
            console.error(
                "Bookmark operation failed:",
                error
            );

            alert("Bookmark operation failed");
        }
    };

    const handleReadArticle = async () => {
        try {
            await ReadingHistoryService.saveHistory(
                article.id
            );

            console.log(
                "Reading history saved:",
                article.id
            );
        } catch (error) {
            console.error(
                "Failed to save reading history:",
                error
            );
        }
    };

    const sendFeedback = async (type) => {
        try {
            const token =
                localStorage.getItem("token");

            await axios.post(
                `http://localhost:8080/feedback/${article.id}?type=${type}`,
                {},
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

            setFeedback(type);
        } catch (error) {
            console.error(
                "Failed to save feedback:",
                error
            );

            alert("Failed to save feedback");
        }
    };

    const result =
        article.sentiment?.toLowerCase() || "";

    const keywords = article.keywords
        ? article.keywords
            .split(",")
            .map(keyword => keyword.trim())
            .filter(
                keyword =>
                    keyword.length > 0
            )
        : [];

    return (
        <>
            <div className="news-card">

                <button
                    className={
                        bookmarked
                            ? "bookmark-btn bookmarked"
                            : "bookmark-btn"
                    }
                    onClick={toggleBookmark}
                    title={
                        bookmarked
                            ? "Remove Bookmark"
                            : "Save Bookmark"
                    }
                >
                    {bookmarked
                        ? <FaBookmark />
                        : <FaRegBookmark />
                    }
                </button>

                <img
                    src={
                        article.imageUrl ||
                        "https://placehold.co/600x350/2563eb/ffffff?text=Technology"
                    }
                    alt={article.title}
                    className="news-image"
                />

                <div className="news-content">

                    <div className="news-meta">

                        <span className="category">
                            {article.category}
                        </span>

                        {article.recommendationReason && (
                            <span className="personalized-badge">
                                ✨ Personalized
                            </span>
                        )}

                    </div>

                    {article.recommendationReason && (
                        <div className="recommendation-reason">
                            ✨ {article.recommendationReason}
                        </div>
                    )}

                    <p
                        className={
                            result.includes("positive")
                                ? "sentiment positive"
                                : result.includes("negative")
                                    ? "sentiment negative"
                                    : "sentiment neutral"
                        }
                    >
                        {result.includes("positive")
                            ? "😊 Positive"
                            : result.includes("negative")
                                ? "😟 Negative"
                                : "😐 Neutral"}
                    </p>

                    <div className="keywords">
                        {keywords.map(
                            (word, index) => (
                                <span
                                    key={index}
                                    className="keyword"
                                >
                                    {word}
                                </span>
                            )
                        )}
                    </div>

                    <h2>
                        {article.title}
                    </h2>

                    <p className="source">
                        {article.source}
                    </p>

                    <p className="date">
                        {new Date(
                            article.publishedDate
                        ).toLocaleDateString()}
                    </p>

                    <div className="feedback-buttons">

                        <button
                            onClick={() =>
                                sendFeedback("LIKE")
                            }
                            className={
                                feedback === "LIKE"
                                    ? "feedback-btn active-like"
                                    : "feedback-btn"
                            }
                        >
                            👍 Like
                        </button>

                        <button
                            onClick={() =>
                                sendFeedback(
                                    "NOT_INTERESTED"
                                )
                            }
                            className={
                                feedback ===
                                "NOT_INTERESTED"
                                    ? "feedback-btn active-dislike"
                                    : "feedback-btn"
                            }
                        >
                            👎 Not Interested
                        </button>

                    </div>

                    <div className="card-actions">

                        <button
                            className="summary-btn"
                            onClick={() =>
                                setShowSummary(true)
                            }
                        >
                            🧠 AI Summary
                        </button>

                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="read-more"
                            onClick={handleReadArticle}
                        >
                            Read Article →
                        </a>

                    </div>

                </div>
            </div>

            {showSummary && (
                <div
                    className="summary-modal"
                    onClick={() =>
                        setShowSummary(false)
                    }
                >
                    <div
                        className="summary-box"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <h2>
                            🧠 AI Summary
                        </h2>

                        <p>
                            {article.summary ||
                                "AI summary unavailable."}
                        </p>

                        <button
                            onClick={() =>
                                setShowSummary(false)
                            }
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </>
    );
}

export default NewsCard;