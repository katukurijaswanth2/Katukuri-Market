import { useState } from 'react'

import './App.css'
import AdminDashboard from './pages/AdminDashboard'
import { Home } from './pages/Home'

function App() {
  const [count, setCount] = useState(0)

  return (
 <>

{/* <Home /> */}
 <AdminDashboard />
 </>
  )
}

export default App
