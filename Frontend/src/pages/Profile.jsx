import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import "../styles/profile.css";

function Profile() {
    const navigate = useNavigate();
    const email = localStorage.getItem("email") || "Reader account";
    const initial = email.charAt(0).toUpperCase();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/");
    };

    return (
        <>
            <Sidebar />

            <div className="profile-page">
                <Navbar />

                <h1 className="profile-title">My Profile</h1>

                <div className="profile-card">
                    <div className="avatar">{initial}</div>

                    <h2>{email}</h2>
                    <p className="profile-role">AI News Reader</p>

                    <div className="profile-links">
                        <Link to="/bookmarks" className="profile-link-btn">
                            Bookmarks
                        </Link>
                        <Link to="/history" className="profile-link-btn">
                            History
                        </Link>
                        <Link to="/preferences" className="profile-link-btn">
                            Preferences
                        </Link>
                    </div>

                    <button className="profile-logout-btn" onClick={handleLogout}>
                        Sign Out
                    </button>
                </div>
            </div>
        </>
    );
}

export default Profile;