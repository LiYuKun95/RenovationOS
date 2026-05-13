'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { tasksApi, Task } from '@/lib/api'
import { getStageLabel } from '@/lib/constants'
import { CheckSquare, Plus } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function TasksPage() {
  const searchParams = useSearchParams()
  const projectId = searchParams.get('projectId')
  
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await tasksApi.list(
          projectId ? { project_id: Number(projectId) } : undefined
        )
        setTasks(data)
      } catch (err) {
        console.error('Failed to fetch tasks:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchTasks()
  }, [projectId])
  
  const handleComplete = async (taskId: number) => {
    try {
      const updated = await tasksApi.complete(taskId)
      setTasks(tasks.map(t => t.id === taskId ? updated : t))
    } catch (err) {
      console.error('Failed to complete task:', err)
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
  
  const incompleteTasks = tasks.filter(t => !t.is_completed)
  const completedTasks = tasks.filter(t => t.is_completed)
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Tasks</h1>
          <Link href="/tasks/new" className="btn-primary">
            <Plus size={20} className="mr-2" />
            New
          </Link>
        </div>
        
        {tasks.length === 0 ? (
          <div className="card text-center py-12">
            <CheckSquare size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-medium mb-2">No tasks yet</h2>
            <p className="text-gray-500 mb-6">Create your first task</p>
            <Link href="/tasks/new" className="btn-primary">
              <Plus size={20} className="mr-2" />
              Create Task
            </Link>
          </div>
        ) : (
          <>
            {incompleteTasks.length > 0 && (
              <section>
                <h2 className="font-medium text-gray-500 mb-3">To Do</h2>
                <div className="space-y-2">
                  {incompleteTasks.map((task) => (
                    <div key={task.id} className="card flex items-center gap-3">
                      <button
                        onClick={() => handleComplete(task.id)}
                        className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-success-500 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <Link href={`/tasks/${task.id}`} className="block">
                          <p className="font-medium truncate">{task.title}</p>
                          <p className="text-sm text-gray-500">{getStageLabel(task.stage)}</p>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            
            {completedTasks.length > 0 && (
              <section>
                <h2 className="font-medium text-gray-500 mb-3">Completed</h2>
                <div className="space-y-2">
                  {completedTasks.map((task) => (
                    <div key={task.id} className="card flex items-center gap-3 opacity-60">
                      <div className="w-6 h-6 rounded-full bg-success-500 flex items-center justify-center flex-shrink-0">
                        <CheckSquare size={14} className="text-white" />
                      </div>
                      <span className="line-through text-gray-500">{task.title}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
