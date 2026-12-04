import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function VerifyOtp() {
    const [email, setEmail] = useState("aditijain0920@gmail.com");
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleVerify = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await axios.post("http://localhost:5000/api/auth/verify-otp", { email, otp });
            alert("Verified! Login to your account.");
            navigate("/login");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid OTP");
        }
    };

    return (
        <div style={{ background: "#EDEDED", minHeight: "100vh", padding: "30px 16px", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ maxWidth: 420, width: "100%", background: "white", padding: "32px", textAlign: "center", borderRadius: "20px", border: "1px solid #E5E5E5" }}>
                <h2>Verify OTP</h2>
                <p>OTP sent to your email</p>
                {error && <p style={{ color: "red" }}>{error}</p>}
                <form onSubmit={handleVerify}>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: "12px", border: "1px solid #DDD" }} />
                    <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: "12px", border: "1px solid #DDD" }} />
                    <button type="submit" style={{ width: "100%", padding: 10, borderRadius: "12px", backgroundColor: "black", color: "white", border: "1px solid gray" }}>Verify</button>
                </form>
            </div>
        </div>
    );
}

export default VerifyOtp;