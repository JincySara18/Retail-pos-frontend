import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import Login from "./pages/Login";
import POS from "./pages/Pos";
import Receipt from "./pages/Receipt";
import ProtectedRoute from "./auth/ProtectedRoute";
import Reports from "./pages/Reports";
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/pos" element={<POS />} />
          <Route path="/receipt/:id" element={<Receipt />} />
          <Route path="*" element={<Navigate to="/login" />} />
          <Route path="/reports"element={ <ProtectedRoute roles={["ADMIN"]}>
      <Reports />
    </ProtectedRoute>
  }
/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
