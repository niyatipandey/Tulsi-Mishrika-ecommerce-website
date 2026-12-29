
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const menuItems = [
  { label: 'Overview', icon: '▦', path: '/admin' },
  { label: 'Orders', icon: '📦', path: '/admin/orders' },
  { label: 'Customers', icon: '👥', path: '/admin/customers' },
  { label: 'Products', icon: '🛍️', path: '/admin/products' },
  { label: 'Inventory', icon: '▤', path: '/admin/inventory' },
  { label: 'Reports', icon: '📊', path: '/admin/reports' },
  { label: 'Settings', icon: '⚙️', path: '/admin/settings' },
]

export default function AdminSidebar() {
  const { profile, user, signOut } = useAuthStore()
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [error, setError] = useState('')

  const adminName =
    profile?.full_name ||
    profile?.name ||
    user?.email ||
    'Admin'

  async function handleLogout() {
    setLoggingOut(true)
    setError('')

    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to log out.'
      )
      setLoggingOut(false)
    }
  }

  return (
    <aside className="w-full md:w-64 md:min-h-screen md:shrink-0 bg-[#20352B] text-white p-4 md:p-6 flex flex-col">

      {/* Brand and mobile menu toggle */}
      <div className="flex items-center justify-between md:block">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">
            Madhu वन
          </h1>

          <p className="text-[10px] md:text-xs text-gray-300 mt-1 md:mt-2 tracking-[0.2em]">
            STORE ADMINISTRATION
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
          className="md:hidden flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
        >
          <span>{mobileMenuOpen ? '✕' : '☰'}</span>
          <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      {/* Collapsible navigation and account section */}
      <div
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } md:flex flex-col flex-1 mt-5 md:mt-10`}
      >
        <nav className="space-y-2 flex-1">
          {menuItems.map(item => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/admin'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-[#D8C49A] text-[#20352B] font-semibold shadow-md'
                    : 'text-gray-200 hover:bg-white/10 hover:translate-x-1'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Admin account */}
        <div className="mt-6 md:mt-8 border-t border-white/20 pt-5">
          <p className="text-xs text-gray-400 uppercase tracking-wider">
            Logged in as
          </p>

          <p className="text-sm font-semibold mt-2 break-all">
            {adminName}
          </p>

          <p className="text-xs text-green-300 mt-2">
            Administrator
          </p>

          {error && (
            <p className="mt-3 text-xs text-red-300">{error}</p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="cursor-pointer mt-5 w-full rounded-xl border border-white/25 px-4 py-3 text-left text-sm text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            {loggingOut ? 'Logging out...' : '↪ Logout'}
          </button>
        </div>
      </div>
    </aside>
  )
}
