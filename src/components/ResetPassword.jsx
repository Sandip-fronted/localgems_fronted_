import React from "react"
import { useForm } from "react-hook-form"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"

const API_BASE = "http://localhost:5000/api"

const ResetPassword = () => {
    const navigate = useNavigate()
    const { token } = useParams() // ✅ get token from URL

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm()

    const onSubmit = async (data) => {
        try {
            await axios.post(`${API_BASE}/users/resetpassword`, {
                token,
                newPassword: data.password,
            })

            alert("✅ Password reset successful")
            navigate("/login") // ✅ stay on page to show success message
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
                <h2 style={{ textAlign: "center", marginBottom: 10 }}>
                    Reset Password
                </h2>

                <p style={{ fontSize: 13, textAlign: "center", marginBottom: 20 }}>
                    Enter your new password
                </p>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* New Password */}
                    <div style={{ marginBottom: 15 }}>
                        <input
                            type="password"
                            placeholder="New Password"
                            {...register("password", {
                                required: "Password is required",
                                minLength: {
                                    value: 6,
                                    message: "Minimum 6 characters",
                                },
                            })}
                            style={{
                                width: "100%",
                                padding: 10,
                                borderRadius: 8,
                                border: "1px solid #ccc",
                            }}
                        />

                        {errors.password && (
                            <p style={{ color: "crimson", fontSize: 12 }}>
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div style={{ marginBottom: 15 }}>
                        <input
                            type="password"
                            placeholder="Confirm Password"
                            {...register("confirmPassword", {
                                required: "Confirm your password",
                                validate: (value) =>
                                    value === watch("password") || "Passwords do not match",
                            })}
                            style={{
                                width: "100%",
                                padding: 10,
                                borderRadius: 8,
                                border: "1px solid #ccc",
                            }}
                        />

                        {errors.confirmPassword && (
                            <p style={{ color: "crimson", fontSize: 12 }}>
                                {errors.confirmPassword.message}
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
                        {isSubmitting ? "Resetting..." : "Reset Password"}
                    </button>
                </form>

                {/* Back */}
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

export default ResetPassword