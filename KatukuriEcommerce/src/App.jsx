import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AdminDashboard from './pages/AdminDashboard'
import { Home } from './pages/Home'
import { Signup } from "./features/Authentication/Signup.jsx";
import { Login } from "./features/Authentication/Login.jsx";
import { Shop } from './pages/Shop.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path='/shop' element ={<Shop />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App