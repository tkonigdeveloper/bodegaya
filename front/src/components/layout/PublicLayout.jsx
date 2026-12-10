import { Outlet } from 'react-router-dom'
import CartBar from '../cart/CartBar.jsx'
import CartDrawer from '../cart/CartDrawer.jsx'
import ScrollToTop from './ScrollToTop.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

// Estructura común de las vistas públicas: navbar, contenido, footer y carrito
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartBar />
      <CartDrawer />
    </div>
  )
}
