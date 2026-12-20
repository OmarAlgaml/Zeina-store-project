import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { LangProvider } from './lib/i18n'
import { CartProvider } from './lib/cart'
import { AuthProvider } from './lib/auth'
import { ShopProvider } from './lib/shop'
import StoreLayout from './components/StoreLayout'
import { Loading } from './components/ui'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderDone from './pages/OrderDone'
import Track from './pages/Track'
import Account from './pages/Account'
import { About, NotFound, Privacy, Shipping, Terms } from './pages/Info'

// The admin console is loaded only when /admin is opened, so shoppers never download it.
const Admin = lazy(() => import('./admin/Admin'))

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <CartProvider>
          <ShopProvider>
            <Routes>
              <Route path="/admin/*" element={<Suspense fallback={<Loading />}><Admin /></Suspense>} />
              <Route element={<StoreLayout />}>
                <Route index element={<Home />} />
                <Route path="shop" element={<Shop />} />
                <Route path="product/:slug" element={<Product />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="order-done" element={<OrderDone />} />
                <Route path="track" element={<Track />} />
                <Route path="account" element={<Account />} />
                <Route path="about" element={<About />} />
                <Route path="shipping" element={<Shipping />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </ShopProvider>
        </CartProvider>
      </AuthProvider>
    </LangProvider>
  )
}
