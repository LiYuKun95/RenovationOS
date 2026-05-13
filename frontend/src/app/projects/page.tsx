'use client'

import { useEffect, useState } from 'react'
import { projectsApi, Project } from '@/lib/api'
import { getStageLabel } from '@/lib/constants'
import { Plus, FolderOpen } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectsApi.list()
        setProjects(data)
      } catch (err) {
        console.error('Failed to fetch projects:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchProjects()
  }, [])
  
  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </AppLayout>
    )
  }
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Projects</h1>
          <Link href="/projects/new" className="btn-primary">
            <Plus size={20} className="mr-2" />
            New
          </Link>
        </div>
        
        {projects.length === 0 ? (
          <div className="card text-center py-12">
            <FolderOpen size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-medium mb-2">No projects yet</h2>
            <p className="text-gray-500 mb-6">Create your first renovation project</p>
            <Link href="/projects/new" className="btn-primary">
              <Plus size={20} className="mr-2" />
              Create Project
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="card block hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-lg">{project.name}</h3>
                    {project.description && (
                      <p className="text-gray-500 text-sm mt-1 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                    {project.address && (
                      <p className="text-gray-400 text-sm mt-1">{project.address}</p>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    project.is_active 
                      ? 'bg-success-500/10 text-success-600' 
                      : 'bg-gray-500/10 text-gray-600'
                  }`}>
                    {project.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                  <span>Stage: {getStageLabel(project.current_stage)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
