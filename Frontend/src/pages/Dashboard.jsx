import { useEffect, useState } from "react";
import NewsService from "../services/NewsService";
import BookmarkService from "../services/BookmarkService";
import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import NewsCard from "../components/NewsCard/NewsCard";
import BreakingNews from "../components/BreakingNews/BreakingNews";
import CategoryBar from "../components/CategoryBar/CategoryBar";
import NewsBot from "../components/NewsBot/NewsBot";
import "../styles/dashboard.css";

function Dashboard() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [bookmarkedIds, setBookmarkedIds] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [feedMode, setFeedMode] = useState("forYou");

    useEffect(() => {
        fetchNews(feedMode);
        fetchBookmarks();
    }, [feedMode]);

    const fetchNews = async (mode = feedMode) => {
        try {
            setLoading(true);
            setError("");
            const response =
                mode === "all"
                    ? await NewsService.getNews()
                    : await NewsService.getRecommendedNews();
            setArticles(response.data || []);
        } catch (err) {
            console.error("Failed to fetch news:", err);
            setError("Failed to load news.");
        } finally {
            setLoading(false);
        }
    };

    const fetchBookmarks = async () => {
        try {
            const response = await BookmarkService.getBookmarks();
            setBookmarkedIds((response.data || []).map((b) => b.id));
        } catch (err) {
            console.error("Failed to fetch bookmarks:", err);
        }
    };

    const handleBookmarkChange = (newsId, bookmarked) => {
        setBookmarkedIds((prev) =>
            bookmarked
                ? prev.includes(newsId)
                    ? prev
                    : [...prev, newsId]
                : prev.filter((id) => id !== newsId)
        );
    };

    const filteredArticles = articles
        .filter((article) => {
            if (selectedCategory === "All") return true;
            return (
                article.category?.trim().toLowerCase() ===
                selectedCategory.trim().toLowerCase()
            );
        })
        .filter((article) => {
            if (!searchTerm.trim()) return true;
            const q = searchTerm.toLowerCase();
            return (
                article.title?.toLowerCase().includes(q) ||
                article.source?.toLowerCase().includes(q) ||
                article.keywords?.toLowerCase().includes(q)
            );
        });

    return (
        <>
            <Sidebar />

            <div className="dashboard-page">
                <Navbar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    onRefresh={() => fetchNews(feedMode)}
                    isRefreshing={loading}
                />

                <div className="dashboard-header">
                    <h1>
                        {feedMode === "forYou" ? "Your News Feed" : "All News"}
                    </h1>
                    <p>
                        Stay updated with technology, AI, startups and world news.
                    </p>
                </div>

                <div className="feed-toggle-row">
                    <button
                        className={
                            feedMode === "forYou"
                                ? "feed-toggle-btn active"
                                : "feed-toggle-btn"
                        }
                        onClick={() => setFeedMode("forYou")}
                    >
                        ✨ For You
                    </button>
                    <button
                        className={
                            feedMode === "all"
                                ? "feed-toggle-btn active"
                                : "feed-toggle-btn"
                        }
                        onClick={() => setFeedMode("all")}
                    >
                        🌐 All News
                    </button>
                </div>

                <CategoryBar
                    selected={selectedCategory}
                    onSelect={setSelectedCategory}
                />

                {loading && (
                    <div className="empty-state">
                        <h2>Loading news...</h2>
                    </div>
                )}

                {!loading && error && (
                    <div className="empty-state">
                        <h2>⚠️ {error}</h2>
                        <button
                            className="refresh-btn"
                            style={{ marginTop: "14px" }}
                            onClick={() => fetchNews(feedMode)}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && filteredArticles.length > 0 && (
                    <>
                        <BreakingNews article={filteredArticles[0]} />

                        <div className="news-grid">
                            {filteredArticles.map((article) => (
                                <NewsCard
                                    key={article.id}
                                    article={article}
                                    isBookmarked={bookmarkedIds.includes(article.id)}
                                    onBookmarkChange={handleBookmarkChange}
                                />
                            ))}
                        </div>
                    </>
                )}

                {!loading && !error && filteredArticles.length === 0 && (
                    <div className="empty-state">
                        <h2>🔍 No news available</h2>
                        <p>
                            Try changing your search, switching to All News, or
                            enabling more categories in Preferences.
                        </p>
                    </div>
                )}
            </div>

            <NewsBot articles={articles} />
        </>
    );
}

export default Dashboard;