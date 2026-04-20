import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Signup() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors }
    } = useForm();

    const password = watch("password");

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError("");
        try {
            const res = await axios.post("/users/register", {
                name: data.name,
                role: data.role,
                email: data.email,
                password: data.password,
            });
            if (res.status === 201) {
                toast.success("Signup successful! Please login to continue.");
                reset();
                navigate("/login");
            }
        } catch (error) {
            setServerError(error.response?.data?.error || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white p-8 border-2 rounded-xl shadow-lg">

                <h2 className="text-3xl font-bold mb-2 text-center">Create Account 🚀</h2>
                <p className="text-gray-500 mb-6 text-center">Join us and start your journey</p>

                {serverError && (
                    <p className="bg-red-100 text-red-600 p-2 rounded mb-3">{serverError}</p>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                    {/* NAME */}
                    <div>
                        <input
                            type="text"
                            placeholder="Full Name"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            {...register("name", {
                                required: "Name is required",
                                minLength: { value: 3, message: "Minimum 3 characters" }
                            })}
                        />
                        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                    </div>

                    {/* ROLE — dropdown with all options including Admin */}
                    <div>
                        <select
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none bg-white text-gray-700"
                            {...register("role", { required: "Please select a role" })}
                            defaultValue=""
                        >
                            <option value="" disabled>Select Role</option>
                            <option value="User">User</option>
                            <option value="Talent">Talent</option>
                            <option value="Admin">Admin</option>
                        </select>
                        {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>}
                    </div>

                    {/* EMAIL */}
                    <div>
                        <input
                            type="email"
                            placeholder="Email"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                    message: "Invalid email format"
                                }
                            })}
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            {...register("password", {
                                required: "Password is required",
                                minLength: { value: 8, message: "Minimum 8 characters" },
                                pattern: {
                                    value: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/,
                                    message: "Must contain uppercase, lowercase & number"
                                }
                            })}
                        />
                        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
                    </div>

                    {/* CONFIRM PASSWORD */}
                    <div>
                        <input
                            type="password"
                            placeholder="Confirm Password"
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                            {...register("confirmPassword", {
                                required: "Confirm your password",
                                validate: (value) => value === password || "Passwords do not match"
                            })}
                        />
                        {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
                    </div>

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition disabled:opacity-50 font-semibold"
                    >
                        {loading ? "Creating Account..." : "Signup"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-4">
                    Already have an account?{" "}
                    <Link to="/login" className="text-blue-600 font-semibold hover:underline">Login</Link>
                </p>
            </div>
        </div>
    );
}