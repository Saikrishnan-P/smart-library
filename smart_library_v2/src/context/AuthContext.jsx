import { createContext, useContext, useState } from "react";
import DEMO_USERS from "../data/users";

const AuthContext = createContext();

// Face-registered names are stored in localStorage by FaceRecognition.jsx
// under the key "libraryai_face_descriptors": [{ label: "Full Name", descriptor: [...] }]
// We use the label (name) to find or auto-create a matching user account.

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [users, setUsers] = useState(DEMO_USERS);

  function login(loginData) {
    const u = users.find(
      u => u.username === loginData.username && u.password === loginData.password
    );
    if (!u) return { success: false, message: "Invalid credentials" };
    setUser(u);
    return { success: true, user: u };
  }

  function faceLogin(name) {
    // 1. Try exact full-name match (case-insensitive)
    let matched = users.find(
      u => u.name.toLowerCase() === name.toLowerCase()
    );

    // 2. Try first-name match
    if (!matched) {
      const first = name.toLowerCase().split(" ")[0];
      matched = users.find(u =>
        u.name.toLowerCase().split(" ")[0] === first
      );
    }

    // 3. No match → auto-create a new account for this face
    if (!matched) {
      const id       = "STU" + String(users.length + 1).padStart(3, "0");
      const username = name.toLowerCase().replace(/\s+/g, "") + id.slice(-3);
      const password = name.split(" ")[0].toLowerCase() + "@lib";
      const newUser  = {
        id,
        name,
        username,
        password,
        email    : username + "@college.edu",
        dept     : "General",
        year     : "1st Year",
        dob      : "",
        avatar   : name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(),
        borrowHistory : [],
        preferences   : [],
      };
      setUsers(prev => [...prev, newUser]);
      matched = newUser;
    }

    setUser(matched);
    return { success: true, user: matched };
  }

  function logout() { setUser(null); }

  function updateUser(updatedFields) {
    const updated = { ...user, ...updatedFields };
    // Recompute avatar initials if name changed
    if (updatedFields.name) {
      updated.avatar = updatedFields.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    }
    setUser(updated);
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
    return { success: true, user: updated };
  }

  function signup(signupData) {
    const id       = "STU" + String(users.length + 1).padStart(3, "0");
    const username = signupData.name.toLowerCase().replace(/\s+/g, "") + id.slice(-3);
    const password = signupData.name.split(" ")[0].toLowerCase() + "@lib";
    const newUser  = {
      ...signupData, id, username, password,
      avatar        : signupData.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(),
      borrowHistory : [],
      preferences   : [],
    };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    return { success: true, user: newUser, username, password };
  }

  return (
    <AuthContext.Provider value={{ user, users, login, faceLogin, logout, signup, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
