import { useEffect, useState } from "react";

import NewsCard from "../components/NewsCard/NewsCard";
import BookmarkService from "../services/BookmarkService";

import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";

import "../styles/bookmarks.css";

function Bookmarks() {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadBookmarks();
    }, []);

    const loadBookmarks = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await BookmarkService.getBookmarks();

            setBookmarks(response.data);
        } catch (error) {
            console.error(
                "Failed to load bookmarks:",
                error
            );

            setError(
                "Failed to load your bookmarks."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleBookmarkChange = (newsId, bookmarked) => {
        if (!bookmarked) {
            setBookmarks(previousBookmarks =>
                previousBookmarks.filter(
                    article => article.id !== newsId
                )
            );
        }
    };

    return (
        <>
            <Sidebar />

            <div className="bookmarks-page">
                <Navbar />

                <div className="bookmarks-header">
                    <h1>🔖 My Bookmarks</h1>

                    <p>
                        Your saved articles in one place
                    </p>
                </div>

                {loading && (
                    <div className="bookmarks-message">
                        <h2>
                            Loading Bookmarks...
                        </h2>
                    </div>
                )}

                {!loading && error && (
                    <div className="bookmarks-message error">
                        <h2>
                            ⚠️ {error}
                        </h2>

                        <button
                            onClick={loadBookmarks}
                            className="retry-btn"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading &&
                    !error &&
                    bookmarks.length === 0 && (
                        <div className="bookmarks-message">
                            <div className="empty-bookmark-icon">
                                🔖
                            </div>

                            <h2>
                                No Bookmarks Yet
                            </h2>

                            <p>
                                Save interesting articles
                                from your news feed and
                                they will appear here.
                            </p>
                        </div>
                    )}

                {!loading &&
                    !error &&
                    bookmarks.length > 0 && (
                        <div className="bookmarks-container">

                            <div className="bookmark-count">
                                <span>
                                    {bookmarks.length}
                                </span>

                                {bookmarks.length === 1
                                    ? " saved article"
                                    : " saved articles"}
                            </div>

                            <div className="news-grid">
                                {bookmarks.map(article => (
                                    <NewsCard
                                        key={article.id}
                                        article={article}
                                        isBookmarked={true}
                                        onBookmarkChange={
                                            handleBookmarkChange
                                        }
                                    />
                                ))}
                            </div>

                        </div>
                    )}
            </div>
        </>
    );
}

export default Bookmarks;