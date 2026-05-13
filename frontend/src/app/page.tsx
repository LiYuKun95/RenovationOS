'use client'

import { useEffect, useState } from 'react'
import { projectsApi, tasksApi, issuesApi, Project, Task, Issue } from '@/lib/api'
import { getStageLabel, getStatusLabel, getStatusColor } from '@/lib/constants'
import { FolderOpen, CheckSquare, AlertCircle, Plus, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [todayTasks, setTodayTasks] = useState<Task[]>([])
  const [openIssues, setOpenIssues] = useState<Issue[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, tasksData, issuesData] = await Promise.all([
          projectsApi.list({ is_active: true }),
          tasksApi.getToday(),
          issuesApi.list({ status: 'open' })
        ])
        setProjects(projectsData.slice(0, 3))
        setTodayTasks(tasksData.slice(0, 5))
        setOpenIssues(issuesData.slice(0, 3))
      } catch (err) {
        console.error('Failed to fetch data:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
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
      <div className="space-y-6">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Active Projects</h2>
            <Link href="/projects" className="text-primary-600 flex items-center gap-1">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          
          {projects.length === 0 ? (
            <div className="card text-center py-8">
              <FolderOpen size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No projects yet</p>
              <Link href="/projects/new" className="btn-primary mt-4 inline-flex">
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
                  <h3 className="font-medium text-lg">{project.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Stage: {getStageLabel(project.current_stage)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
        
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Today's Tasks</h2>
            <Link href="/tasks" className="text-primary-600 flex items-center gap-1">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          
          {todayTasks.length === 0 ? (
            <div className="card text-center py-6">
              <CheckSquare size={40} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500">No tasks for today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div key={task.id} className="card flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${task.is_completed ? 'bg-success-500' : 'bg-gray-300'}`} />
                  <span className={task.is_completed ? 'line-through text-gray-500' : ''}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
        
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Open Issues</h2>
            <Link href="/issues" className="text-primary-600 flex items-center gap-1">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          
          {openIssues.length === 0 ? (
            <div className="card text-center py-6">
              <AlertCircle size={40} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500">No open issues</p>
            </div>
          ) : (
            <div className="space-y-2">
              {openIssues.map((issue) => (
                <Link 
                  key={issue.id} 
                  href={`/issues/${issue.id}`}
                  className="card block"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${getStatusColor(issue.status)}`} />
                    <span className="font-medium">{issue.title}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {getStatusLabel(issue.status)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  )
}
