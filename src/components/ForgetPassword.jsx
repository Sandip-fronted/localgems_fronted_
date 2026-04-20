import React from "react"
import { useForm } from "react-hook-form"
import axios from "axios"
import { useNavigate } from "react-router-dom"

const API_BASE = 'http://localhost:5000/api'

const ForgetPassword = () => {
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm()

    const onSubmit = async (data) => {
        try {
            await axios.post(`${API_BASE}/users/forgetpassword`, {
                email: data.email,
            })

            alert("✅ Reset link sent to your email")
            navigate("/login")
        } catch (err) {
            console.error(err)
            alert(err?.response?.data?.message || "❌ Something went wrong")
        }
    }

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#FDF6EE",
            }}
        >
            <div
                style={{
                    width: 350,
                    padding: 30,
                    borderRadius: 16,
                    background: "#fff",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                }}
            >
                <h2 style={{ marginBottom: 10, textAlign: "center" }}>
                    Forgot Password
                </h2>

                <p style={{ fontSize: 13, textAlign: "center", marginBottom: 20 }}>
                    Enter your email to receive a reset link
                </p>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Email */}
                    <div style={{ marginBottom: 15 }}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: "Invalid email",
                                },
                            })}
                            style={{
                                width: "100%",
                                padding: 10,
                                borderRadius: 8,
                                border: "1px solid #ccc",
                            }}
                        />

                        {errors.email && (
                            <p style={{ color: "crimson", fontSize: 12 }}>
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            width: "100%",
                            padding: 12,
                            background: "#C4622D",
                            color: "#fff",
                            border: "none",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontWeight: "bold",
                        }}
                    >
                        {isSubmitting ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                {/* Back to login */}
                <p
                    style={{
                        marginTop: 15,
                        textAlign: "center",
                        fontSize: 13,
                        cursor: "pointer",
                        color: "#C4622D",
                    }}
                    onClick={() => navigate("/login")}
                >
                    ← Back to Login
                </p>
            </div>
        </div>
    )
}

export default ForgetPassword