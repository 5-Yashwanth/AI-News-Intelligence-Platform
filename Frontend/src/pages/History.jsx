import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import ReadingHistoryService from "../services/ReadingHistoryService";
import NewsCard from "../components/NewsCard/NewsCard";

import "../styles/history.css";


function History() {

    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {
        fetchHistory();
    }, []);


    const fetchHistory = async () => {

        try {

            setLoading(true);
            setError("");

            const response =
                await ReadingHistoryService.getHistory();

            setHistory(response.data);

        } catch (error) {

            console.error(
                "Failed to fetch reading history:",
                error
            );

            setError(
                "Failed to load reading history."
            );

        } finally {

            setLoading(false);

        }
    };


    return (
        <>
            <Sidebar />

            <div className="history-page">

                <Navbar />


                {/* Page Header */}

                <div className="history-header">

                    <h1>
                        📖 Reading History
                    </h1>

                    <p>
                        Articles you have recently read
                    </p>

                </div>


                {/* Loading */}

                {loading && (

                    <div className="history-message">

                        <h2>
                            Loading History...
                        </h2>

                    </div>

                )}


                {/* Error */}

                {!loading && error && (

                    <div className="history-message error">

                        <h2>
                            ⚠️ {error}
                        </h2>

                        <button
                            onClick={fetchHistory}
                            className="retry-btn"
                        >
                            Try Again
                        </button>

                    </div>

                )}


                {/* Empty History */}

                {!loading &&
                    !error &&
                    history.length === 0 && (

                        <div className="history-message">

                            <div className="empty-icon">
                                📚
                            </div>

                            <h2>
                                No Reading History
                            </h2>

                            <p>
                                Articles you read will
                                appear here.
                            </p>

                        </div>

                    )}


                {/* History Articles */}

                {!loading &&
                    !error &&
                    history.length > 0 && (

                        <div className="history-container">

                            <div className="history-count">

                                <span>
                                    {history.length}
                                </span>

                                {history.length === 1
                                    ? " article read"
                                    : " articles read"}

                            </div>


                            <div className="news-grid">

                                {history.map(item => (

                                    <div
                                        className="history-card-wrapper"
                                        key={item.id}
                                    >

                                        <NewsCard
                                            article={item.news}
                                        />

                                        <div className="history-time">

                                            🕒 Read on{" "}

                                            {new Date(
                                                item.viewedAt
                                            ).toLocaleString(
                                                "en-IN",
                                                {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                }
                                            )}

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    )}

            </div>
        </>
    );
}


export default History;