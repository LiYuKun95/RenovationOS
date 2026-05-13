'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore, useUIStore } from '@/lib/store'
import { 
  Home, 
  FolderOpen, 
  CheckSquare, 
  Camera, 
  AlertCircle,
  Menu,
  Sun,
  Moon,
  LogOut,
  User
} from 'lucide-react'
import Link from 'next/link'

interface NavItemProps {
  href: string
  icon: React.ReactNode
  label: string
  active: boolean
}

function NavItem({ href, icon, label, active }: NavItemProps) {
  return (
    <Link href={href} className={active ? 'nav-item-active' : 'nav-item'}>
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </Link>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const { isDarkMode, toggleDarkMode, sidebarOpen, setSidebarOpen } = useUIStore()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  useEffect(() => {
    const token = useAuthStore.getState().token
    if (!token && pathname !== '/login') {
      router.push('/login')
    }
  }, [pathname, router])
  
  if (!mounted) return null
  
  if (pathname === '/login') {
    return <>{children}</>
  }
  
  const navItems = [
    { href: '/', icon: <Home size={24} />, label: 'Home' },
    { href: '/projects', icon: <FolderOpen size={24} />, label: 'Projects' },
    { href: '/tasks', icon: <CheckSquare size={24} />, label: 'Tasks' },
    { href: '/photos', icon: <Camera size={24} />, label: 'Photos' },
    { href: '/issues', icon: <AlertCircle size={24} />, label: 'Issues' },
  ]
  
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white dark:bg-gray-800 shadow-sm safe-top sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Menu size={24} />
          </button>
          
          <h1 className="text-lg font-semibold">RenovationOS</h1>
          
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </div>
      </header>
      
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        >
          <div 
            className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-800 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <p className="font-medium">{user?.full_name || user?.username}</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
              </div>
            </div>
            
            <nav className="p-4">
              <Link 
                href="/profile"
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => setSidebarOpen(false)}
              >
                <User size={20} />
                <span>Profile</span>
              </Link>
              
              <button 
                onClick={() => {
                  logout()
                  router.push('/login')
                }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 w-full text-left text-danger-500"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      )}
      
      <main className="flex-1 p-4 pb-24">
        {children}
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 safe-bottom z-40">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => (
            <NavItem
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              active={pathname === item.href}
            />
          ))}
        </div>
      </nav>
    </div>
  )
}
