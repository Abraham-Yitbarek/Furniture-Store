
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";

import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Products from "./pages/Products.jsx";
import Categories from "./pages/Categories.jsx";
import Orders from "./pages/Orders.jsx";
import Customers from "./pages/Customers.jsx";
import Inventory from "./pages/Inventory.jsx";
import Reviews from "./pages/Reviews.jsx";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />

          <Route element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<AdminDashboard />} />

              <Route path="/products" element={<Products />} />

              <Route path="/categories" element={<Categories />} />

              <Route path="/orders" element={<Orders />} />

              <Route path="/customers" element={<Customers />} />

              <Route path="/inventory" element={<Inventory />} />

              <Route path="/reviews" element={<Reviews />} />

            </Route>
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;