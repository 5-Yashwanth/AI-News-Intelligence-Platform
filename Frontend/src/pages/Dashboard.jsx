import { useEffect, useState } from "react";

import NewsService from "../services/NewsService";
import BookmarkService from "../services/BookmarkService";

import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import NewsCard from "../components/NewsCard/NewsCard";
import BreakingNews from "../components/BreakingNews/BreakingNews";
import CategoryBar from "../components/CategoryBar/CategoryBar";

import "../styles/dashboard.css";


function Dashboard() {

    // ==========================================
    // News
    // ==========================================

    const [articles, setArticles] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==========================================
    // Bookmarked Articles
    // ==========================================

    const [bookmarkedIds, setBookmarkedIds] = useState([]);


    // ==========================================
    // Category Filter
    // ==========================================

    const [selectedCategory, setSelectedCategory] =
        useState("All");


    // ==========================================
    // Search
    // ==========================================

    const [searchTerm, setSearchTerm] = useState("");


    // ==========================================
    // Load News + Bookmarks
    // ==========================================

    useEffect(() => {

        fetchNews();
        fetchBookmarks();

    }, []);


    // ==========================================
    // Fetch Personalized News
    // ==========================================

    const fetchNews = async () => {

        try {

            setLoading(true);
            setError("");

            const response =
                await NewsService.getRecommendedNews();

            console.log(
                "Recommended News:",
                response.data
            );

            setArticles(response.data);

        } catch (error) {

            console.error(
                "Failed to fetch recommended news:",
                error
            );

            setError(
                "Failed to load personalized news."
            );

        } finally {

            setLoading(false);

        }
    };


    // ==========================================
    // Refresh Recommendations
    // ==========================================

    const refreshNews = async () => {

        await fetchNews();

    };


    // ==========================================
    // Fetch User Bookmarks
    // ==========================================

    const fetchBookmarks = async () => {

        try {

            const response =
                await BookmarkService.getBookmarks();

            console.log(
                "User Bookmarks:",
                response.data
            );

            const ids = response.data.map(
                bookmark => bookmark.id
            );

            setBookmarkedIds(ids);

        } catch (error) {

            console.error(
                "Failed to fetch bookmarks:",
                error
            );

        }
    };


    // ==========================================
    // Handle Bookmark Changes
    // ==========================================

    const handleBookmarkChange = (
        newsId,
        bookmarked
    ) => {

        if (bookmarked) {

            setBookmarkedIds(previousIds => {

                if (previousIds.includes(newsId)) {
                    return previousIds;
                }

                return [
                    ...previousIds,
                    newsId
                ];

            });

        } else {

            setBookmarkedIds(previousIds =>
                previousIds.filter(
                    id => id !== newsId
                )
            );

        }

    };


    // ==========================================
    // Loading
    // ==========================================

    if (loading) {

        return (

            <div
                style={{
                    textAlign: "center",
                    padding: "100px 20px"
                }}
            >

                <h2>
                    🧠 Loading Personalized News...
                </h2>

                <p
                    style={{
                        color: "#6b7280",
                        marginTop: "10px"
                    }}
                >
                    Finding articles based on your
                    interests and reading activity.
                </p>

            </div>

        );

    }


    // ==========================================
    // Error
    // ==========================================

    if (error) {

        return (

            <div
                style={{
                    textAlign: "center",
                    padding: "100px 20px"
                }}
            >

                <h2>
                    ⚠️ {error}
                </h2>

                <p
                    style={{
                        color: "#6b7280",
                        marginTop: "10px"
                    }}
                >
                    Please try again.
                </p>

                <button
                    onClick={fetchNews}
                    style={{
                        marginTop: "20px",
                        padding: "10px 20px",
                        border: "none",
                        borderRadius: "8px",
                        background: "#2563eb",
                        color: "white",
                        cursor: "pointer",
                        fontSize: "14px"
                    }}
                >
                    🔄 Try Again
                </button>

            </div>

        );

    }


    // ==========================================
    // Filter Articles
    // ==========================================

    const filteredArticles = articles

        // ======================================
        // Category Filter
        // ======================================

        .filter(article => {

            if (selectedCategory === "All") {
                return true;
            }

            return (
                article.category
                    ?.trim()
                    .toLowerCase() ===
                selectedCategory
                    .trim()
                    .toLowerCase()
            );

        })


        // ======================================
        // Search Filter
        // ======================================

        .filter(article => {

            const title =
                article.title?.toLowerCase() || "";

            const search =
                searchTerm.toLowerCase();

            return title.includes(search);

        });


    // ==========================================
    // UI
    // ==========================================

    return (

        <>

            <Sidebar />


            <div
                style={{
                    marginLeft: "280px",
                    padding: "30px"
                }}
            >

                {/* ==================================
                    Navbar
                ================================== */}

                <Navbar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                />


                {/* ==================================
                    Dashboard Header
                ================================== */}

                <div className="dashboard-header">

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "20px",
                            flexWrap: "wrap"
                        }}
                    >

                        <div>

                            <h1>
                                Latest AI News
                            </h1>

                            <p>
                                Stay updated with technology,
                                AI, startups and world news.
                            </p>

                            <p
                                style={{
                                    marginTop: "12px",
                                    fontWeight: "600",
                                    color: "#2563eb"
                                }}
                            >
                                ✨ Your Personalized Feed
                            </p>

                        </div>


                        {/* ==================================
                            Refresh Button
                        ================================== */}

                        <button
                            onClick={refreshNews}
                            disabled={loading}
                            style={{
                                padding: "10px 18px",
                                border: "1px solid #dbeafe",
                                borderRadius: "8px",
                                background: "#eff6ff",
                                color: "#2563eb",
                                cursor: "pointer",
                                fontWeight: "600",
                                fontSize: "14px"
                            }}
                        >
                            🔄 Refresh
                        </button>

                    </div>

                </div>


                {/* ==================================
                    Category Bar
                ================================== */}

                <CategoryBar
                    selected={selectedCategory}
                    onSelect={setSelectedCategory}
                />


                {/* ==================================
                    Breaking News
                ================================== */}

                {filteredArticles.length > 0 && (

                    <BreakingNews
                        article={filteredArticles[0]}
                    />

                )}


                {/* ==================================
                    News Grid
                ================================== */}

                <div className="news-grid">

                    {filteredArticles.map(
                        article => (

                            <NewsCard
                                key={article.id}
                                article={article}
                                isBookmarked={
                                    bookmarkedIds.includes(
                                        article.id
                                    )
                                }
                                onBookmarkChange={
                                    handleBookmarkChange
                                }
                            />

                        )
                    )}

                </div>


                {/* ==================================
                    No News Message
                ================================== */}

                {filteredArticles.length === 0 && (

                    <div
                        style={{
                            textAlign: "center",
                            padding: "50px",
                            color: "#6b7280"
                        }}
                    >

                        <h2>
                            🔍 No news available
                        </h2>

                        <p>
                            Try changing your search or
                            enabling more categories in
                            your preferences.
                        </p>

                    </div>

                )}

            </div>

        </>

    );

}


export default Dashboard;