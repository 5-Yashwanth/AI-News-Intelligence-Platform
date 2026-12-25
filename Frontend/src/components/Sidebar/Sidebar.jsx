import "./sidebar.css";

import DashboardIcon from "@mui/icons-material/Dashboard";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import HistoryIcon from "@mui/icons-material/History";
import { NavLink, useNavigate } from "react-router-dom";

const NAV_ITEMS = [
    { to: "/dashboard", label: "Home", icon: <DashboardIcon /> },
    { to: "/bookmarks", label: "Bookmarks", icon: <BookmarkIcon /> },
    { to: "/history", label: "History", icon: <HistoryIcon /> },
    { to: "/analytics", label: "Analytics", icon: <AnalyticsIcon /> },
    { to: "/preferences", label: "Preferences", icon: <SettingsIcon /> },
];

function Sidebar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/");
    };

    return (
        <aside className="sidebar">
            <div className="logo">🤖 AI News</div>

            <nav className="sidebar-nav">
                {NAV_ITEMS.map(({ to, label, icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            isActive ? "sidebar-link active" : "sidebar-link"
                        }
                    >
                        {icon}
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <button className="logout-btn" onClick={handleLogout}>
                <LogoutIcon />
                <span>Logout</span>
            </button>
        </aside>
    );
}

export default Sidebar;