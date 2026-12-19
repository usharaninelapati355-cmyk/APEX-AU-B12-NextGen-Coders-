
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./context/AuthContext";
import api from "./api";
import "./App.css";

const categories = [
  "All",
  "Programming",
  "Web Development",
  "Design",
  "Marketing",
  "Communication",
  "Creative",
  "Business",
  "Other"
];

const getUserId = (user) =>
  String(user?._id || user?.id || "");

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  fallback;

const getList = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const mapSkill = (skill) => {
  const owner = skill.user || skill.owner || {};

  return {
    id: String(skill._id || skill.id || ""),
    name: skill.title || skill.name || "Untitled Skill",
    category: skill.category || "Other",
    type: skill.type || "Both",
    description: skill.description || "",
    owner:
      typeof owner === "object"
        ? owner.name || owner.email || "Skill Link Member"
        : "Skill Link Member",
    ownerId: String(
      typeof owner === "object"
        ? owner._id || owner.id || ""
        : owner || ""
    ),
    icon: "💡"
  };
};

const mapRequest = (request) => {
  const skill = request.skill || {};
  const sender = request.sender || {};
  const receiver = request.receiver || {};

  return {
    id: String(request._id || request.id || ""),
    skillId: String(
      typeof skill === "object"
        ? skill._id || skill.id || ""
        : skill
    ),
    skill:
      typeof skill === "object"
        ? skill.title || "Skill"
        : "Skill",
    sender,
    receiver,
    owner:
      receiver.name || receiver.email || "Skill Owner",
    requester:
      sender.name || sender.email || "User",
    status: request.status || "Pending",
    createdAt: request.createdAt
  };
};

export default function App() {
  const {
    user,
    loading,
    register,
    login,
    logout
  } = useAuth();

  const [page, setPage] = useState("Home");
  const [authMode, setAuthMode] = useState("login");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [mySkill, setMySkill] = useState({
    name: "",
    category: "Programming",
    type: "Both",
    description: ""
  });

  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [busy, setBusy] = useState(false);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [requestsLoading, setRequestsLoading] = useState(false);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const goTo = (nextPage) => {
    setPage(nextPage);
    setMessage("");
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // LOAD ALL SKILLS
  const fetchSkills = useCallback(async () => {
    setSkillsLoading(true);

    try {
      const response = await api.get("/skills");

      // Debug logs: check the API response and skill count in browser Console.
      console.log("API RESPONSE:", response.data);

      const list = getList(response.data, "skills");
      console.log("SKILLS COUNT FROM API:", list.length);

      const mappedSkills = list
        .filter((skill) => skill && (skill._id || skill.id))
        .map(mapSkill);

      console.log("MAPPED SKILLS:", mappedSkills);
      console.log("MAPPED SKILLS COUNT:", mappedSkills.length);

      setSkills(mappedSkills);
    } catch (error) {
      console.error(
        "Skills Error:",
        error.response?.data || error
      );

      showMessage(
        getErrorMessage(error, "Unable to load skills."),
        "error"
      );
    } finally {
      setSkillsLoading(false);
    }
  }, []);

  // LOAD REQUESTS AND NOTIFICATIONS
  const fetchUserData = useCallback(async () => {
    if (!user) {
      setRequests([]);
      setNotifications([]);
      return;
    }

    setRequestsLoading(true);

    try {
      const results = await Promise.allSettled([
        api.get("/requests"),
        api.get("/notifications")
      ]);

      // REQUESTS
      if (results[0].status === "fulfilled") {
        const list = getList(
          results[0].value.data,
          "requests"
        );

        setRequests(list.map(mapRequest));
      } else {
        console.error(
          "Request Error:",
          results[0].reason
        );
      }

      // NOTIFICATIONS
      if (results[1].status === "fulfilled") {
        const list = getList(
          results[1].value.data,
          "notifications"
        );

        setNotifications(list);
      } else {
        console.error(
          "Notification Error:",
          results[1].reason
        );
      }
    } catch (error) {
      console.error("User Data Error:", error);
    } finally {
      setRequestsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSkills();
  }, [fetchSkills]);

  useEffect(() => {
    if (!loading) {
      fetchUserData();
    }
  }, [fetchUserData, loading]);

  // LOGIN AND REGISTER
  const handleAuth = async (e) => {
    e.preventDefault();

    if (busy) return;

    if (
      authMode === "register" &&
      !formData.name.trim()
    ) {
      showMessage("Please enter your full name.", "error");
      return;
    }

    if (!formData.email.trim()) {
      showMessage("Please enter your email.", "error");
      return;
    }

    if (formData.password.length < 8) {
      showMessage(
        "Password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    setBusy(true);

    try {
      const result =
        authMode === "register"
          ? await register(
            formData.name.trim(),
            formData.email.trim(),
            formData.password
          )
          : await login(
            formData.email.trim(),
            formData.password
          );

      if (!result?.success) {
        showMessage(
          result?.message || "Authentication failed.",
          "error"
        );
        return;
      }

      setFormData({
        name: "",
        email: "",
        password: ""
      });

      if (
        result.loggedIn ||
        result.user ||
        authMode === "login"
      ) {
        goTo("Dashboard");
      } else {
        setAuthMode("login");
        goTo("Login");
      }

      showMessage(
        result.message || "Authentication successful!"
      );
    } catch (error) {
      console.error("Auth Error:", error);

      showMessage(
        getErrorMessage(
          error,
          "Authentication failed."
        ),
        "error"
      );
    } finally {
      setBusy(false);
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();

      setRequests([]);
      setNotifications([]);

      goTo("Home");
      showMessage("Logged out successfully.");
    } catch (error) {
      showMessage("Unable to logout.", "error");
    }
  };

  // ADD SKILL
  const addSkill = async (e) => {
    e.preventDefault();

    if (!user) {
      setAuthMode("login");
      goTo("Login");
      showMessage("Please login first.", "error");
      return;
    }

    if (
      !mySkill.name.trim() ||
      !mySkill.description.trim()
    ) {
      showMessage(
        "Please fill all skill details.",
        "error"
      );
      return;
    }

    setBusy(true);

    try {
      await api.post("/skills", {
        title: mySkill.name.trim(),
        category: mySkill.category,
        type: mySkill.type,
        description: mySkill.description.trim()
      });

      setMySkill({
        name: "",
        category: "Programming",
        type: "Both",
        description: ""
      });

      await fetchSkills();

      goTo("My Skills");

      showMessage("Skill added successfully!");
    } catch (error) {
      console.error("Add Skill Error:", error);

      showMessage(
        getErrorMessage(error, "Unable to add skill."),
        "error"
      );
    } finally {
      setBusy(false);
    }
  };

  // DELETE SKILL
  const deleteSkill = async (id) => {
    if (!window.confirm("Do you want to delete this skill?")) {
      return;
    }

    try {
      await api.delete(`/skills/${id}`);

      await fetchSkills();

      showMessage("Skill deleted successfully!");
    } catch (error) {
      showMessage(
        getErrorMessage(error, "Unable to delete skill."),
        "error"
      );
    }
  };

  // SEND SKILL REQUEST
  const sendRequest = async (skill) => {
    if (!user) {
      setAuthMode("login");
      goTo("Login");

      showMessage(
        "Please login to request a skill.",
        "error"
      );
      return;
    }

    if (!skill.id) {
      showMessage("Invalid skill ID.", "error");
      return;
    }

    const currentUserId = getUserId(user);

    if (
      skill.ownerId &&
      skill.ownerId === currentUserId
    ) {
      showMessage(
        "You cannot request your own skill.",
        "error"
      );
      return;
    }

    const exists = requests.some((item) => {
      const senderId = getUserId(item.sender);

      return (
        item.skillId === String(skill.id) &&
        senderId === currentUserId &&
        item.status === "Pending"
      );
    });

    if (exists) {
      showMessage(
        "You already requested this skill.",
        "error"
      );
      return;
    }

    try {
      await api.post("/requests", {
        skill: skill.id,
        message: "I would like to learn this skill."
      });

      await fetchUserData();

      showMessage(
        "Skill request sent successfully!"
      );
    } catch (error) {
      console.error(
        "Send Request Error:",
        error.response?.data || error
      );

      showMessage(
        getErrorMessage(
          error,
          "Unable to send request."
        ),
        "error"
      );
    }
  };

  // ACCEPT OR REJECT REQUEST
  const updateRequest = async (id, status) => {
    try {
      await api.patch(`/requests/${id}`, {
        status
      });

      await fetchUserData();

      showMessage(
        `Request ${status.toLowerCase()} successfully!`
      );
    } catch (error) {
      console.error("Update Request Error:", error);

      showMessage(
        getErrorMessage(
          error,
          "Unable to update request."
        ),
        "error"
      );
    }
  };

  // MARK ONE NOTIFICATION AS READ
  const markNotificationRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === String(id)
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (error) {
      showMessage(
        "Unable to update notification.",
        "error"
      );
    }
  };

  // MARK ALL NOTIFICATIONS AS READ
  const markAllNotificationsRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true
        }))
      );

      showMessage(
        "All notifications marked as read."
      );
    } catch (error) {
      showMessage(
        "Unable to update notifications.",
        "error"
      );
    }
  };

  // FILTER DATA
  const currentUserId = getUserId(user);

  const mySkills = skills.filter(
    (skill) => skill.ownerId === currentUserId
  );

  const filteredSkills = skills.filter((skill) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      skill.name.toLowerCase().includes(searchText) ||
      skill.category.toLowerCase().includes(searchText) ||
      skill.description.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" ||
      skill.category === category;

    return matchesSearch && matchesCategory;
  });

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const incomingRequests = requests.filter(
    (item) =>
      getUserId(item.receiver) === currentUserId
  );

  const outgoingRequests = requests.filter(
    (item) =>
      getUserId(item.sender) === currentUserId
  );

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <h2>Skill Link</h2>
        <p>Loading your experience...</p>
      </div>
    );
  }

  const navItems = user
    ? [
      "Home",
      "Explore Skills",
      "Dashboard",
      "My Skills",
      "Requests",
      "Notifications",
      "Profile"
    ]
    : ["Home", "Explore Skills"];

  return (
    <div className="app-container">

      {/* NAVBAR */}
      <header className="navbar">

        <div
          className="brand"
          onClick={() => goTo("Home")}
        >
          <span className="brand-icon">S</span>

          <span>
            Skill
            <span className="brand-highlight">
              Link
            </span>
          </span>
        </div>

        <nav className="nav-links">
          {navItems.map((item) => (
            <button
              key={item}
              className={
                page === item
                  ? "nav-link active"
                  : "nav-link"
              }
              onClick={() => goTo(item)}
            >
              {item}

              {item === "Notifications" &&
                unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-greeting">
                Hi, {user.name || user.email}
              </span>

              <button
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setAuthMode("login");
                  goTo("Login");
                }}
              >
                Login
              </button>

              <button
                className="btn btn-primary"
                onClick={() => {
                  setAuthMode("register");
                  goTo("Register");
                }}
              >
                Join Now
              </button>
            </>
          )}
        </div>
      </header>

      <main className="main-content">

        {/* ALERT MESSAGE */}
        {message && (
          <div className={`alert ${messageType}`}>
            <span>{message}</span>

            <button onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {/* HOME */}
        {page === "Home" && (
          <>
            <section className="hero">

              <div className="hero-content">

                <span className="eyebrow">
                  ✦ CONNECT • LEARN • GROW
                </span>

                <h1>
                  Share Your Skills.
                  <br />
                  <span>
                    Discover New Possibilities.
                  </span>
                </h1>

                <p>
                  Skill Link connects passionate learners
                  and skilled individuals. Share your
                  knowledge, learn something new, and
                  grow together.
                </p>

                <div className="hero-actions">

                  <button
                    className="btn btn-primary btn-large"
                    onClick={() => goTo("Explore Skills")}
                  >
                    Explore Skills →
                  </button>

                  {!user && (
                    <button
                      className="btn btn-outline btn-large"
                      onClick={() => {
                        setAuthMode("register");
                        goTo("Register");
                      }}
                    >
                      Get Started
                    </button>
                  )}

                </div>

                <div className="hero-stats">
                  <div>
                    <strong>{skillsLoading ? "..." : `${skills.length}+`}</strong>
                    <span>Skills</span>
                  </div>

                  <div>
                    <strong>100+</strong>
                    <span>Learners</span>
                  </div>

                  <div>
                    <strong>50+</strong>
                    <span>Connections</span>
                  </div>
                </div>

              </div>

              <div className="hero-visual">

                <div className="visual-card visual-main">
                  <div className="visual-icon">
                    🚀
                  </div>

                  <h3>Learn. Share. Succeed.</h3>

                  <p>
                    Your skills can create new opportunities.
                  </p>

                  <div className="visual-progress">
                    <span></span>
                  </div>

                  <small>
                    Keep growing every day
                  </small>
                </div>

                <div className="floating-card floating-one">
                  💻 Web Development
                </div>

                <div className="floating-card floating-two">
                  🎨 Creative Design
                </div>

              </div>
            </section>

            <section className="section">

              <div className="section-heading">
                <span className="eyebrow">
                  WHAT WE OFFER
                </span>

                <h2>Everything You Need to Grow</h2>

                <p>
                  Build connections through knowledge sharing.
                </p>
              </div>

              <div className="feature-grid">

                {[
                  [
                    "🔍",
                    "Explore Skills",
                    "Discover valuable skills shared by the community."
                  ],
                  [
                    "🤝",
                    "Connect & Learn",
                    "Connect with people and exchange knowledge."
                  ],
                  [
                    "📊",
                    "Track Progress",
                    "Manage your learning and skill requests."
                  ]
                ].map(([icon, title, description]) => (
                  <article
                    className="feature-card"
                    key={title}
                  >
                    <div className="feature-icon">
                      {icon}
                    </div>

                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}

              </div>
            </section>

            <section className="cta-section">

              <h2>
                Ready to Share What You Know?
              </h2>

              <p>
                Join a community where everyone has
                something to teach.
              </p>

              <button
                className="btn btn-light btn-large"
                onClick={() => {
                  setAuthMode("register");
                  goTo("Register");
                }}
              >
                Join Skill Link →
              </button>

            </section>
          </>
        )}

        {/* LOGIN AND REGISTER */}
        {(page === "Login" || page === "Register") && (
          <section className="auth-section">

            <div className="auth-decoration">

              <span className="eyebrow">
                WELCOME TO SKILL LINK
              </span>

              <h1>
                Grow Together.
                <br />
                <span>Learn Together.</span>
              </h1>

              <p>
                Connect with talented people, exchange
                knowledge, and unlock your potential.
              </p>

              <div className="auth-illustration">
                🤝
              </div>

            </div>

            <form
              className="auth-card"
              onSubmit={handleAuth}
            >

              <div className="auth-logo">S</div>

              <h2>
                {authMode === "login"
                  ? "Welcome Back!"
                  : "Create Account"}
              </h2>

              <p>
                {authMode === "login"
                  ? "Login to continue your journey."
                  : "Join our community and start learning."}
              </p>

              {authMode === "register" && (
                <label>
                  Full Name

                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </label>
              )}

              <label>
                Email Address

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </label>

              <label>
                Password

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </label>

              <button
                className="btn btn-primary auth-submit"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Please wait..."
                  : authMode === "login"
                    ? "Login to Account →"
                    : "Create Account →"}
              </button>

              <p className="auth-switch">
                {authMode === "login"
                  ? "Don't have an account?"
                  : "Already have an account?"}

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(
                      authMode === "login"
                        ? "register"
                        : "login"
                    );
                    setMessage("");
                  }}
                >
                  {authMode === "login"
                    ? " Register"
                    : " Login"}
                </button>
              </p>

            </form>
          </section>
        )}

        {/* EXPLORE SKILLS */}
        {page === "Explore Skills" && (
          <section className="page-section">

            <div className="section-heading">

              <span className="eyebrow">
                DISCOVER OPPORTUNITIES
              </span>

              <h1>Explore Skills</h1>

              <p>
                Find skills, connect with learners,
                and grow your knowledge.
              </p>

            </div>

            <div className="search-toolbar">

              <input
                type="search"
                placeholder="Search skills or categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button
                className="btn btn-outline"
                onClick={fetchSkills}
                disabled={skillsLoading}
              >
                {skillsLoading ? "Loading..." : "Refresh"}
              </button>

            </div>

            {skillsLoading ? (
              <p className="empty-state">
                Loading skills...
              </p>
            ) : (
              <div className="skill-grid">

                {filteredSkills.map((skill) => (
                  <article
                    className="skill-card"
                    key={skill.id}
                  >

                    <div className="skill-icon">
                      {skill.icon}
                    </div>

                    <span className="skill-category">
                      {skill.category}
                    </span>

                    <h3>{skill.name}</h3>

                    <p>{skill.description}</p>

                    <div className="skill-meta">
                      <span>
                        👤 {skill.owner}
                      </span>

                      <span>{skill.type}</span>
                    </div>

                    <button
                      className="btn btn-primary btn-full"
                      onClick={() => sendRequest(skill)}
                    >
                      Request Skill →
                    </button>

                  </article>
                ))}

              </div>
            )}

            {!skillsLoading &&
              filteredSkills.length === 0 && (
                <p className="empty-state">
                  {skills.length === 0
                    ? "No skills available yet. Please add skills to the database."
                    : "No matching skills found."}
                </p>
              )}

          </section>
        )}

        {/* DASHBOARD */}
        {page === "Dashboard" && user && (
          <section className="page-section">

            <div className="dashboard-welcome">

              <span className="eyebrow">
                YOUR WORKSPACE
              </span>

              <h1>
                Welcome, {user.name || "Learner"}! 👋
              </h1>

              <p>
                Here is an overview of your Skill Link activity.
              </p>

            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <span>📚</span>
                <strong>{skills.length}</strong>
                <p>Available Skills</p>
              </div>

              <div className="stat-card">
                <span>🤝</span>
                <strong>{outgoingRequests.length}</strong>
                <p>My Requests</p>
              </div>

              <div className="stat-card">
                <span>⭐</span>
                <strong>{mySkills.length}</strong>
                <p>My Skills</p>
              </div>

            </div>

            <div className="content-card">

              <h2>Quick Actions</h2>

              <div className="quick-actions">

                <button
                  onClick={() => goTo("Explore Skills")}
                >
                  🔍 Explore Skills
                </button>

                <button
                  onClick={() => goTo("My Skills")}
                >
                  ➕ Add My Skills
                </button>

                <button
                  onClick={() => goTo("Requests")}
                >
                  📨 View Requests
                </button>

                <button
                  onClick={() => goTo("Notifications")}
                >
                  🔔 Notifications ({unreadCount})
                </button>

              </div>
            </div>

          </section>
        )}

        {/* MY SKILLS */}
        {page === "My Skills" && user && (
          <section className="page-section">

            <div className="section-heading">

              <span className="eyebrow">
                SHARE YOUR KNOWLEDGE
              </span>

              <h1>My Skills</h1>

              <p>
                Add your skills and let others learn from you.
              </p>

            </div>

            <form
              className="content-card skill-form"
              onSubmit={addSkill}
            >

              <h2>Add a New Skill</h2>

              <label>
                Skill Name

                <input
                  value={mySkill.name}
                  onChange={(e) =>
                    setMySkill({
                      ...mySkill,
                      name: e.target.value
                    })
                  }
                  placeholder="e.g. JavaScript Development"
                  required
                />
              </label>

              <label>
                Category

                <select
                  value={mySkill.category}
                  onChange={(e) =>
                    setMySkill({
                      ...mySkill,
                      category: e.target.value
                    })
                  }
                >
                  {categories
                    .filter((item) => item !== "All")
                    .map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Skill Type

                <select
                  value={mySkill.type}
                  onChange={(e) =>
                    setMySkill({
                      ...mySkill,
                      type: e.target.value
                    })
                  }
                >
                  <option value="Teaching">
                    Teaching
                  </option>

                  <option value="Learning">
                    Learning
                  </option>

                  <option value="Both">
                    Both
                  </option>
                </select>
              </label>

              <label>
                Description

                <textarea
                  value={mySkill.description}
                  onChange={(e) =>
                    setMySkill({
                      ...mySkill,
                      description: e.target.value
                    })
                  }
                  placeholder="Describe your skill..."
                  required
                />
              </label>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={busy}
              >
                {busy ? "Saving..." : "Add Skill →"}
              </button>

            </form>

            <div className="skill-grid">

              {mySkills.map((skill) => (
                <article
                  className="skill-card"
                  key={skill.id}
                >

                  <div className="skill-icon">
                    {skill.icon}
                  </div>

                  <span className="skill-category">
                    {skill.category}
                  </span>

                  <h3>{skill.name}</h3>

                  <p>{skill.description}</p>

                  <span className="skill-category">
                    {skill.type}
                  </span>

                  <button
                    className="btn btn-outline"
                    onClick={() => deleteSkill(skill.id)}
                  >
                    Delete Skill
                  </button>

                </article>
              ))}

              {mySkills.length === 0 && (
                <p className="empty-state">
                  You haven't added any skills yet.
                </p>
              )}

            </div>

          </section>
        )}

        {/* REQUESTS */}
        {page === "Requests" && user && (
          <section className="page-section">

            <div className="section-heading">

              <span className="eyebrow">
                LEARNING CONNECTIONS
              </span>

              <h1>My Skill Requests</h1>

              <p>
                Track sent requests and manage requests
                received from others.
              </p>

            </div>

            {requestsLoading ? (
              <p className="empty-state">
                Loading requests...
              </p>
            ) : (
              <>

                <div className="content-card">

                  <h2>Requests Received</h2>

                  {incomingRequests.length === 0 ? (
                    <p className="empty-state">
                      No incoming requests yet.
                    </p>
                  ) : (
                    incomingRequests.map((request) => (
                      <div
                        className="request-row"
                        key={request.id}
                      >

                        <div>

                          <h3>{request.skill}</h3>

                          <p>
                            Requested by: {request.requester}
                          </p>

                          <p>
                            Status:{" "}
                            <strong>{request.status}</strong>
                          </p>

                        </div>

                        {request.status === "Pending" && (
                          <div className="request-actions">

                            <button
                              className="btn btn-primary"
                              onClick={() =>
                                updateRequest(
                                  request.id,
                                  "Accepted"
                                )
                              }
                            >
                              Accept
                            </button>

                            <button
                              className="btn btn-outline"
                              onClick={() =>
                                updateRequest(
                                  request.id,
                                  "Rejected"
                                )
                              }
                            >
                              Reject
                            </button>

                          </div>
                        )}

                      </div>
                    ))
                  )}

                </div>

                <div className="content-card">

                  <h2>Requests Sent</h2>

                  {outgoingRequests.length === 0 ? (
                    <div className="empty-state">

                      <span>📨</span>

                      <h3>No requests yet</h3>

                      <p>
                        Explore skills and send your first request.
                      </p>

                      <button
                        className="btn btn-primary"
                        onClick={() =>
                          goTo("Explore Skills")
                        }
                      >
                        Explore Skills
                      </button>

                    </div>
                  ) : (
                    outgoingRequests.map((request) => (
                      <div
                        className="request-row"
                        key={request.id}
                      >

                        <div>

                          <h3>{request.skill}</h3>

                          <p>
                            Skill owner: {request.owner}
                          </p>

                        </div>

                        <span className="status-badge">
                          {request.status}
                        </span>

                      </div>
                    ))
                  )}

                </div>

              </>
            )}

          </section>
        )}

        {/* NOTIFICATIONS */}
        {page === "Notifications" && user && (
          <section className="page-section">

            <div className="section-heading">

              <span className="eyebrow">
                STAY UPDATED
              </span>

              <h1>Notifications</h1>

              <p>
                Your latest Skill Link activity.
              </p>

            </div>

            <div className="content-card">

              {notifications.length > 0 && (
                <button
                  className="btn btn-outline"
                  onClick={markAllNotificationsRead}
                >
                  Mark All as Read
                </button>
              )}

              {notifications.length === 0 ? (
                <div className="empty-state">

                  <span>🔔</span>

                  <h3>You're all caught up!</h3>

                  <p>
                    New activity will appear here.
                  </p>

                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    className="request-row"
                    key={notification._id || notification.id}
                    onClick={() => {
                      if (!notification.isRead) {
                        markNotificationRead(
                          notification._id || notification.id
                        );
                      }
                    }}
                  >

                    <div>

                      <h3>
                        {notification.title ||
                          notification.message ||
                          "New notification"}
                      </h3>

                      <p>
                        {notification.createdAt
                          ? new Date(
                            notification.createdAt
                          ).toLocaleString()
                          : ""}
                      </p>

                    </div>

                    <span className="status-badge">
                      {notification.isRead
                        ? "Read"
                        : "Unread"}
                    </span>

                  </div>
                ))
              )}

            </div>

          </section>
        )}

        {/* PROFILE */}
        {page === "Profile" && user && (
          <section className="page-section">

            <div className="section-heading">

              <span className="eyebrow">
                YOUR ACCOUNT
              </span>

              <h1>My Profile</h1>

            </div>

            <div className="content-card profile-card">

              <div className="profile-avatar">
                {(user.name || user.email || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <h2>
                {user.name || "Skill Link User"}
              </h2>

              <p>{user.email}</p>

              <span className="status-badge">
                Active Member
              </span>

              <div className="profile-details">

                <div>
                  <strong>Account</strong>
                  <span>Registered Member</span>
                </div>

                <div>
                  <strong>My Skills</strong>
                  <span>{mySkills.length}</span>
                </div>

                <div>
                  <strong>Requests Sent</strong>
                  <span>{outgoingRequests.length}</span>
                </div>

              </div>

              <button
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>

          </section>
        )}

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-main">

          <div>

            <div className="brand footer-brand">

              <span className="brand-icon">
                S
              </span>

              <span>
                Skill
                <span className="brand-highlight">
                  Link
                </span>
              </span>

            </div>

            <p>
              Empowering people through skill sharing
              and meaningful connections.
            </p>

          </div>

          <div>

            <h3>Quick Links</h3>

            <button onClick={() => goTo("Home")}>
              Home
            </button>

            <button
              onClick={() => goTo("Explore Skills")}
            >
              Explore Skills
            </button>

            {user && (
              <button
                onClick={() => goTo("Dashboard")}
              >
                Dashboard
              </button>
            )}

          </div>

          <div>

            <h3>Community</h3>

            <p>Learn Together</p>
            <p>Share Knowledge</p>
            <p>Grow Together</p>

          </div>

        </div>

        <div className="footer-bottom">
          © 2026 Skill Link. All rights reserved.
        </div>

      </footer>

    </div>
  );
}
