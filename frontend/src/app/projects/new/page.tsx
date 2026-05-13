'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { projectsApi } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function NewProjectPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    try {
      const project = await projectsApi.create({
        name,
        description: description || undefined,
        address: address || undefined
      })
      router.push(`/projects/${project.id}`)
    } catch (err) {
      setError('Failed to create project')
      setIsLoading(false)
    }
  }
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl font-bold">New Project</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-4 rounded-xl bg-danger-500/10 text-danger-500 text-center">
              {error}
            </div>
          )}
          
          <div>
            <label className="label">Project Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="e.g., Kitchen Renovation"
              required
            />
          </div>
          
          <div>
            <label className="label">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="input"
              placeholder="Site address"
            />
          </div>
          
          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-[120px]"
              placeholder="Project description..."
              rows={4}
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !name}
            className="btn-primary w-full"
          >
            {isLoading ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      </div>
    </AppLayout>
  )
}
