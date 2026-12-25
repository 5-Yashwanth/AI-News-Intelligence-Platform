import { Link } from "react-router-dom";
import "./breakingnews.css";

function BreakingNews({ article }) {
    if (!article) return null;

    return (
        <div className="breaking-news">
            <div className="overlay">
                <span className="breaking-tag">🔥 Breaking News</span>
                <h1>{article.title}</h1>
                <p>{article.source}</p>
                <Link to={`/news/${article.id}`}>Read Full Story →</Link>
            </div>
        </div>
    );
}

export default BreakingNews;