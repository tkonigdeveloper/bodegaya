import { Route, Routes } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout.jsx'
import PublicLayout from './components/layout/PublicLayout.jsx'
import Inventory from './pages/admin/Inventory.jsx'
import NewProduct from './pages/admin/NewProduct.jsx'
import Orders from './pages/admin/Orders.jsx'
import Profile from './pages/admin/Profile.jsx'
import Catalog from './pages/Catalog.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Register from './pages/Register.jsx'
import PrivateRoute from './routes/PrivateRoute.jsx'

export default function App() {
  return (
    <Routes>
      {/* Vistas públicas */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalog />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Vistas privadas: requieren sesión (PrivateRoute) */}
      <Route element={<PrivateRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/perfil" element={<Profile />} />
          <Route path="/publicaciones/nueva" element={<NewProduct />} />
          <Route path="/admin/pedidos" element={<Orders />} />
          <Route path="/admin/inventario" element={<Inventory />} />
        </Route>
      </Route>
    </Routes>
  )
}
