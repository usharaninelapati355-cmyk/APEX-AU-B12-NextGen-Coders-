
const handleSubmit = async (e) => {
  e.preventDefault();

  const { name, email, password, confirmPassword } = formData;

  if (!name.trim() || !email.trim() || !password || !confirmPassword) {
    setError("Please fill in all fields.");
    return;
  }

  if (password.length < 8 || password.length > 72) {
    setError("Password must contain 8 to 72 characters.");
    return;
  }

  if (password !== confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    const result = await register(
      name.trim(),
      email.trim().toLowerCase(),
      password
    );

    if (result?.success) {
      navigate("/dashboard");
    } else {
      setError(result?.message || "Registration failed. Please try again.");
    }

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    setError(
      error.response?.data?.message ||
      error.message ||
      "Unable to register. Please try again."
    );

  } finally {
    setLoading(false);
  }
};
