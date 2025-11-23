import React from "react";
import SprintManager from "./SprintManager";
import { useUser } from "@clerk/clerk-react";
import "./Home.css";

// Only import SprintManager — all sprint/task logic is inside that component
function Home() {
  const {user} = useUser()
  return (
    <div className="home-container">
      <h2>Hello,{user ? user.firstName || user.fullName || user.emailAddress : "admin"}</h2>
      <h4>You are now Admin:</h4>
      <SprintManager />  {/* Handles all logic for sprints and tasks */}
    </div>
  );
}

export default Home;
