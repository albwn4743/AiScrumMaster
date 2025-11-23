import React from "react";
import { SignedIn, SignedOut, RedirectToSignIn, useUser, SignInButton, UserButton } from "@clerk/clerk-react";
import Home from "./Home";
import UserDashboard from "./User";
import "./App.css";

function App() {
  const { isSignedIn, user } = useUser();

  if (!isSignedIn) {
    return (
      <div className="centered">
        <h2>Sprint Manager</h2>
        <SignInButton />
      </div>
    );
  }

  // Example role logic, assuming you add a 'role' attribute to user.publicMetadata
  const userRole = user.publicMetadata?.role || "user";

  return (
    <div className="container">
      <UserButton />
      {userRole === "admin" ? <Home /> : <UserDashboard />}
    </div>
  );
}

export default App;
