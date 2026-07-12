import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { userApi } from "../services/api";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(
      "dit_library_user"
    );

    return storedUser
      ? JSON.parse(storedUser)
      : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem(
      "dit_library_token"
    );
  });

  const [loading, setLoading] = useState(true);


  const login = async (
    email,
    password
  ) => {
    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    const response = await userApi.post(
      "/auth/login",
      formData,
      {
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded"
        }
      }
    );

    const loginData = response.data;

    localStorage.setItem(
      "dit_library_token",
      loginData.access_token
    );

    localStorage.setItem(
      "dit_library_user",
      JSON.stringify(loginData.user)
    );

    setToken(loginData.access_token);
    setUser(loginData.user);

    return loginData.user;
  };


  const logout = () => {
    localStorage.removeItem(
      "dit_library_token"
    );

    localStorage.removeItem(
      "dit_library_user"
    );

    setToken(null);
    setUser(null);
  };


  const refreshProfile = async () => {
    const response = await userApi.get(
      "/auth/me"
    );

    localStorage.setItem(
      "dit_library_user",
      JSON.stringify(response.data)
    );

    setUser(response.data);

    return response.data;
  };


  useEffect(() => {
    const validateSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await refreshProfile();
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    validateSession();
  }, []);


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}