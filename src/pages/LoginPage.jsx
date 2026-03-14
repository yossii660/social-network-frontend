import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function LoginPage() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleLogin = async () => {
        try {
            const response = await api.post("/api/auth/login", {
                username,
                password,
            });

            if (response.data.success) {
                localStorage.setItem("userId", response.data.userId);
                localStorage.setItem("username", response.data.username);
                navigate("/dashboard");
            } else {
                setMessage("התחברות נכשלה. קוד שגיאה: " + response.data.errorCode);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאה בשרת");
        }
    };

    return (
        <div className="page">
            <div className="card">
                <h2>התחברות</h2>

                <input
                    className="input"
                    type="text"
                    placeholder="שם משתמש"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <br /><br />

                <input
                    className="input"
                    type="password"
                    placeholder="סיסמה"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <br /><br />

                <button className="btn btn-primary" onClick={handleLogin}>
                    התחבר
                </button>

                {message && <div className="message">{message}</div>}

                <p>
                    <Link to="/register">אין לי חשבון</Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;