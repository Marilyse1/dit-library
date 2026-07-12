import {
  Navigate,
  Route,
  Routes
} from "react-router";

import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Categories from "./pages/Categories";
import Users from "./pages/Users";
import Borrowings from "./pages/Borrowings";
import Profile from "./pages/Profile";


export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<Login />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={<Dashboard />}
          />

          <Route
            path="/books"
            element={<Books />}
          />

          <Route
            path="/categories"
            element={<Categories />}
          />

          <Route
            path="/users"
            element={<Users />}
          />

          <Route
            path="/borrowings"
            element={<Borrowings />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}