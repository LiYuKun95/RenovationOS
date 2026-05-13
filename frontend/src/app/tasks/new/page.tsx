'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { tasksApi, projectsApi, Project } from '@/lib/api'
import { workflowStages } from '@/lib/constants'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function NewTaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedProjectId = searchParams.get('projectId')
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectId, setProjectId] = useState(preselectedProjectId || '')
  const [stage, setStage] = useState('planning')
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  useState(() => {
    projectsApi.list({ is_active: true }).then(setProjects)
  })
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    try {
      await tasksApi.create({
        title,
        description: description || undefined,
        project_id: Number(projectId),
        stage
      })
      router.push('/tasks')
    } catch (err) {
      setError('Failed to create task')
      setIsLoading(false)
    }
  }
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/tasks" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl font-bold">New Task</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-4 rounded-xl bg-danger-500/10 text-danger-500 text-center">
              {error}
            </div>
          )}
          
          <div>
            <label className="label">Project *</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="input"
              required
            >
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Task title"
              required
            />
          </div>
          
          <div>
            <label className="label">Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="input"
            >
              {workflowStages.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-[100px]"
              placeholder="Task description..."
              rows={3}
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !title || !projectId}
            className="btn-primary w-full"
          >
            {isLoading ? 'Creating...' : 'Create Task'}
          </button>
        </form>
      </div>
    </AppLayout>
  )
}
