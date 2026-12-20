import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AdminDashboard from './pages/AdminDashboard'
import { Home } from './pages/Home'
import { Signup } from "./features/Authentication/Signup.jsx";
import { Login } from "./features/Authentication/Login.jsx";
import { Shop } from './pages/Shop.jsx';
import Cart from './pages/Cart.jsx';
import { ProductDetails } from './pages/ProductDetails.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />

        {/* Admin only */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Example: logged-in users only (uncomment if you want it for the cart)
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<Cart />} />
        </Route>
        */}
      </Routes>
    </BrowserRouter>
  )
}

export default App