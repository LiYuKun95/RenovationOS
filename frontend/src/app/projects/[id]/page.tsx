'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { projectsApi, tasksApi, photosApi, issuesApi, checklistsApi, Project, Task, Photo, Issue, Checklist } from '@/lib/api'
import { getStageLabel, workflowStages } from '@/lib/constants'
import { ArrowLeft, Plus, CheckSquare, Camera, AlertCircle, ClipboardList, Trash2, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function ProjectDetailPage() {
  const router = useRouter()
  const params = useParams()
  const projectId = Number(params.id)
  
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [photos, setPhotos] = useState<Photo[]>([])
  const [issues, setIssues] = useState<Issue[]>([])
  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectData, tasksData, photosData, issuesData, checklistsData] = await Promise.all([
          projectsApi.get(projectId),
          tasksApi.list({ project_id: projectId }),
          photosApi.list({ project_id: projectId }),
          issuesApi.list({ project_id: projectId }),
          checklistsApi.list({ project_id: projectId })
        ])
        setProject(projectData)
        setTasks(tasksData)
        setPhotos(photosData)
        setIssues(issuesData)
        setChecklists(checklistsData)
      } catch (err) {
        console.error('Failed to fetch project:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [projectId])
  
  const handleAdvanceStage = async () => {
    if (!project) return
    try {
      const updated = await projectsApi.advanceStage(project.id)
      setProject(updated)
    } catch (err) {
      console.error('Failed to advance stage:', err)
    }
  }
  
  const handleDelete = async () => {
    if (!project) return
    if (!confirm('Are you sure you want to delete this project?')) return
    
    try {
      await projectsApi.delete(project.id)
      router.push('/projects')
    } catch (err) {
      console.error('Failed to delete project:', err)
    }
  }
  
  const handleGenerateChecklist = async () => {
    try {
      const checklist = await checklistsApi.generateDeparture(projectId)
      setChecklists([...checklists, checklist])
    } catch (err) {
      console.error('Failed to generate checklist:', err)
    }
  }
  
  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </AppLayout>
    )
  }
  
  if (!project) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p>Project not found</p>
        </div>
      </AppLayout>
    )
  }
  
  const currentStageIndex = workflowStages.findIndex(s => s.value === project.current_stage)
  
  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft size={24} />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{project.name}</h1>
            <p className="text-sm text-gray-500">{project.address}</p>
          </div>
          <button 
            onClick={handleDelete}
            className="p-2 rounded-lg text-danger-500 hover:bg-danger-500/10"
          >
            <Trash2 size={20} />
          </button>
        </div>
        
        <div className="card">
          <h2 className="font-medium mb-3">Workflow Progress</h2>
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {workflowStages.map((stage, index) => (
              <div 
                key={stage.value}
                className={`flex-1 min-w-[60px] text-center py-2 px-1 rounded-lg text-xs ${
                  index === currentStageIndex 
                    ? 'bg-primary-500 text-white' 
                    : index < currentStageIndex 
                      ? 'bg-success-500/10 text-success-600' 
                      : 'bg-gray-100 dark:bg-gray-700'
                }`}
              >
                {stage.label}
              </div>
            ))}
          </div>
          {currentStageIndex < workflowStages.length - 1 && (
            <button 
              onClick={handleAdvanceStage}
              className="btn-secondary w-full mt-3"
            >
              Advance to Next Stage
            </button>
          )}
        </div>
        
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium flex items-center gap-2">
              <CheckSquare size={20} />
              Tasks ({tasks.length})
            </h2>
            <Link href={`/tasks/new?projectId=${projectId}`} className="text-primary-600">
              <Plus size={20} />
            </Link>
          </div>
          <div className="space-y-2">
            {tasks.slice(0, 3).map((task) => (
              <Link 
                key={task.id} 
                href={`/tasks/${task.id}`}
                className="card flex items-center gap-3"
              >
                <div className={`w-4 h-4 rounded-full border-2 ${
                  task.is_completed 
                    ? 'bg-success-500 border-success-500' 
                    : 'border-gray-300'
                }`} />
                <span className={task.is_completed ? 'line-through text-gray-500' : ''}>
                  {task.title}
                </span>
              </Link>
            ))}
            {tasks.length > 3 && (
              <Link href={`/tasks?projectId=${projectId}`} className="text-primary-600 text-center block py-2">
                View all {tasks.length} tasks
              </Link>
            )}
          </div>
        </section>
        
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium flex items-center gap-2">
              <Camera size={20} />
              Photos ({photos.length})
            </h2>
            <Link href={`/photos/upload?projectId=${projectId}`} className="text-primary-600">
              <Plus size={20} />
            </Link>
          </div>
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.slice(0, 6).map((photo) => (
                <div 
                  key={photo.id}
                  className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg"
                />
              ))}
            </div>
          )}
        </section>
        
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium flex items-center gap-2">
              <AlertCircle size={20} />
              Issues ({issues.filter(i => i.status !== 'closed').length})
            </h2>
            <Link href={`/issues/new?projectId=${projectId}`} className="text-primary-600">
              <Plus size={20} />
            </Link>
          </div>
          <div className="space-y-2">
            {issues.filter(i => i.status !== 'closed').slice(0, 3).map((issue) => (
              <Link 
                key={issue.id} 
                href={`/issues/${issue.id}`}
                className="card"
              >
                <span className="font-medium">{issue.title}</span>
              </Link>
            ))}
          </div>
        </section>
        
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium flex items-center gap-2">
              <ClipboardList size={20} />
              Departure Checklists
            </h2>
            <button onClick={handleGenerateChecklist} className="text-primary-600">
              <Plus size={20} />
            </button>
          </div>
          <div className="space-y-2">
            {checklists.filter(c => c.is_departure).map((checklist) => (
              <Link 
                key={checklist.id} 
                href={`/checklists/${checklist.id}`}
                className="card flex items-center justify-between"
              >
                <span>{checklist.name}</span>
                <ChevronRight size={20} className="text-gray-400" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
