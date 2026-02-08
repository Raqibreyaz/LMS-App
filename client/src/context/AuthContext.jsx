import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  registerUserApi,
  getUserApi,
  loginUserApi,
  logoutUserApi,
} from "../api/authApi";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState();
  const navigate = useNavigate();

  console.log(user);
  const fetchUser = () => {
    getUserApi().then((res) => setUser(res.data));
  };

  const login = (email, password) => {
    // In a real app, this would make an API call
    // const userData = { email, name: email.split("@")[0] };
    // setUser(userData);
    loginUserApi({ email, password }).then(() => {
      navigate("/");
      fetchUser();
    });
  };

  const register = (email, password, name) => {
    // In a real app, this would make an API call
    // const userData = { email, name: email.split("@")[0] };
    // setUser(userData);
    registerUserApi({ email, password, name }).then(() => {
      navigate("/");
      fetchUser();
    });
  };

  const logout = () => {
    logoutUserApi().then(() => setUser(null));
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
