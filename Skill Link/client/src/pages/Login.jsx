
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await login(email, password);

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <Link to="/" className="text-3xl font-bold text-indigo-400">
          SkillLink
        </Link>

        <h1 className="text-3xl text-white font-bold mt-8">
          Welcome Back
        </h1>

        <p className="text-slate-400 mt-2 mb-6">
          Login to continue learning.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          {error && (
            <div className="text-red-400 bg-red-500/10 p-3 rounded-lg">
              {error}
            </div>
          )}

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            autoComplete="email"
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold p-3 rounded-lg disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login →"}
          </button>

        </form>

        <p className="text-slate-400 text-center mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-indigo-400">
            Join Now
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
