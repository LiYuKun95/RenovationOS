import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, authApi } from '@/lib/api'

interface AuthState {
  token: string | null
  user: User | null
  isLoading: boolean
  setToken: (token: string | null) => void
  setUser: (user: User | null) => void
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isLoading: false,
      
      setToken: (token) => {
        set({ token })
        if (typeof window !== 'undefined') {
          if (token) {
            localStorage.setItem('token', token)
          } else {
            localStorage.removeItem('token')
          }
        }
      },
      
      setUser: (user) => set({ user }),
      
      login: async (username, password) => {
        set({ isLoading: true })
        try {
          const data = await authApi.login(username, password)
          get().setToken(data.access_token)
          await get().fetchUser()
        } finally {
          set({ isLoading: false })
        }
      },
      
      logout: () => {
        get().setToken(null)
        set({ user: null })
      },
      
      fetchUser: async () => {
        const token = get().token
        if (!token) return
        
        try {
          const user = await authApi.getMe()
          set({ user })
        } catch {
          get().logout()
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token })
    }
  )
)

interface UIState {
  isDarkMode: boolean
  sidebarOpen: boolean
  toggleDarkMode: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isDarkMode: false,
      sidebarOpen: false,
      
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      setSidebarOpen: (open) => set({ sidebarOpen: open })
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({ isDarkMode: state.isDarkMode })
    }
  )
)
