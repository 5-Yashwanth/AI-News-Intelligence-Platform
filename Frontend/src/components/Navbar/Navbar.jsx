import "./navbar.css";

import SearchIcon from "@mui/icons-material/Search";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import RefreshIcon from "@mui/icons-material/Refresh";
import { NavLink } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

function Navbar({
    searchTerm = "",
    setSearchTerm,
    placeholder = "Search news...",
    onRefresh,
    isRefreshing = false
}) {
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="navbar">
            {setSearchTerm ? (
                <div className="search-box">
                    <SearchIcon className="search-icon" />
                    <input
                        type="text"
                        placeholder={placeholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            ) : (
                <div />
            )}

            <div className="navbar-right">
                {onRefresh && (
                    <button
                        className="theme-toggle-btn"
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        title="Refresh news"
                        aria-label="Refresh news"
                    >
                        <RefreshIcon className={isRefreshing ? "spin" : ""} />
                    </button>
                )}

                <button
                    className="theme-toggle-btn"
                    onClick={toggleTheme}
                    title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    aria-label="Toggle theme"
                >
                    {theme === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
                </button>

                <NavLink
                    to="/profile"
                    className="icon-link"
                    title="Profile"
                >
                    <AccountCircleIcon className="profile-icon" />
                </NavLink>
            </div>
        </header>
    );
}

export default Navbar;