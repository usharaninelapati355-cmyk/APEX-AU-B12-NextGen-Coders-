
// MAIN APP
return (
  <div className="app">
    {Header()}

    <main>
      {page === "home" && HomePage()}

      {page === "register" && AuthPage({ isRegister: true })}

      {page === "login" && AuthPage({ isRegister: false })}

      {page === "dashboard" && loggedIn && Dashboard()}

      {page === "explore" && ExplorePage()}

      {page === "addSkill" && loggedIn && AddSkillPage()}

      {page === "mySkills" && loggedIn && MySkillsPage()}

      {page === "requests" && loggedIn && RequestsPage()}

      {page === "notifications" && loggedIn && NotificationsPage()}

      {page === "profile" && loggedIn && ProfilePage()}

      {loggedIn && loading && (
        <p className="loading-message">Loading data...</p>
      )}
    </main>

    {Footer()}
  </div>
);
}

export default App;
