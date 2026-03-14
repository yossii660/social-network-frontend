import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function RegisterPage() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleRegister = async () => {
        try {
            const response = await api.post("/api/auth/register", {
                username,
                password,
                confirmPassword,
            });

            if (response.data.success) {
                setMessage("נרשמת בהצלחה");
                navigate("/login");
            } else {
                setMessage("הרשמה נכשלה. קוד שגיאה: " + response.data.errorCode);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאה בשרת");
        }
    };

    return (
        <div className="page">
            <div className="card">
                <h2>הרשמה</h2>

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

                <input
                    className="input"
                    type="password"
                    placeholder="אימות סיסמה"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <br /><br />

                <button className="btn btn-primary" onClick={handleRegister}>
                    הירשם
                </button>

                {message && <div className="message">{message}</div>}

                <p>
                    <Link to="/login">כבר יש לי חשבון</Link>
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;