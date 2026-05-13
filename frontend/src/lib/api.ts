import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export interface User {
  id: number
  username: string
  email: string
  full_name: string | null
  phone: string | null
  is_active: boolean
  created_at: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  address: string | null
  owner_id: number
  current_stage: string
  is_active: boolean
  start_date: string | null
  end_date: string | null
  created_at: string
  updated_at: string
}

export interface Task {
  id: number
  project_id: number
  title: string
  description: string | null
  stage: string
  assigned_user_id: number | null
  due_date: string | null
  is_completed: boolean
  completed_at: string | null
  priority: number
  created_at: string
  updated_at: string
}

export interface Photo {
  id: number
  project_id: number
  filename: string
  original_filename: string | null
  minio_path: string
  stage: string | null
  description: string | null
  taken_at: string | null
  uploaded_by_id: number | null
  created_at: string
}

export interface Issue {
  id: number
  project_id: number
  title: string
  description: string | null
  status: string
  priority: number
  reporter_id: number
  assigned_user_id: number | null
  resolved_at: string | null
  resolution_note: string | null
  created_at: string
  updated_at: string
}

export interface ChecklistItem {
  id: number
  checklist_id: number
  item_name: string
  quantity: number
  is_checked: boolean
  category: string | null
  notes: string | null
  created_at: string
}

export interface Checklist {
  id: number
  project_id: number
  name: string
  checklist_type: string | null
  is_departure: boolean
  created_at: string
  items: ChecklistItem[]
}

export const authApi = {
  login: async (username: string, password: string) => {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },
  
  register: async (data: { username: string; email: string; password: string; full_name?: string }) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data
  }
}

export const projectsApi = {
  list: async (params?: { is_active?: boolean }) => {
    const response = await api.get<Project[]>('/projects', { params })
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get<Project>(`/projects/${id}`)
    return response.data
  },
  
  create: async (data: Partial<Project>) => {
    const response = await api.post<Project>('/projects', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Project>) => {
    const response = await api.put<Project>(`/projects/${id}`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    await api.delete(`/projects/${id}`)
  },
  
  advanceStage: async (id: number) => {
    const response = await api.post<Project>(`/projects/${id}/advance-stage`)
    return response.data
  }
}

export const tasksApi = {
  list: async (params?: { project_id?: number; is_completed?: boolean }) => {
    const response = await api.get<Task[]>('/tasks', { params })
    return response.data
  },
  
  getToday: async () => {
    const response = await api.get<Task[]>('/tasks/today')
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get<Task>(`/tasks/${id}`)
    return response.data
  },
  
  create: async (data: Partial<Task>) => {
    const response = await api.post<Task>('/tasks', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Task>) => {
    const response = await api.put<Task>(`/tasks/${id}`, data)
    return response.data
  },
  
  complete: async (id: number) => {
    const response = await api.post<Task>(`/tasks/${id}/complete`)
    return response.data
  },
  
  delete: async (id: number) => {
    await api.delete(`/tasks/${id}`)
  }
}

export const photosApi = {
  list: async (params?: { project_id?: number }) => {
    const response = await api.get<Photo[]>('/photos', { params })
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get<Photo>(`/photos/${id}`)
    return response.data
  },
  
  getUrl: async (id: number) => {
    const response = await api.get(`/photos/${id}/url`)
    return response.data.url
  },
  
  upload: async (projectId: number, file: File, description?: string) => {
    const formData = new FormData()
    formData.append('project_id', projectId.toString())
    formData.append('file', file)
    if (description) {
      formData.append('description', description)
    }
    const response = await api.post<Photo>('/photos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },
  
  delete: async (id: number) => {
    await api.delete(`/photos/${id}`)
  }
}

export const issuesApi = {
  list: async (params?: { project_id?: number; status?: string }) => {
    const response = await api.get<Issue[]>('/issues', { params })
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get<Issue>(`/issues/${id}`)
    return response.data
  },
  
  create: async (data: Partial<Issue>) => {
    const response = await api.post<Issue>('/issues', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Issue>) => {
    const response = await api.put<Issue>(`/issues/${id}`, data)
    return response.data
  },
  
  resolve: async (id: number, resolutionNote?: string) => {
    const response = await api.post<Issue>(`/issues/${id}/resolve`, null, {
      params: { resolution_note: resolutionNote }
    })
    return response.data
  },
  
  delete: async (id: number) => {
    await api.delete(`/issues/${id}`)
  }
}

export const checklistsApi = {
  list: async (params?: { project_id?: number }) => {
    const response = await api.get<Checklist[]>('/checklists', { params })
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get<Checklist>(`/checklists/${id}`)
    return response.data
  },
  
  create: async (data: Partial<Checklist>) => {
    const response = await api.post<Checklist>('/checklists', data)
    return response.data
  },
  
  generateDeparture: async (projectId: number) => {
    const response = await api.post<Checklist>(`/checklists/generate-departure/${projectId}`)
    return response.data
  },
  
  toggleItem: async (checklistId: number, itemId: number) => {
    const response = await api.post<ChecklistItem>(`/checklists/${checklistId}/items/${itemId}/toggle`)
    return response.data
  },
  
  delete: async (id: number) => {
    await api.delete(`/checklists/${id}`)
  }
}
