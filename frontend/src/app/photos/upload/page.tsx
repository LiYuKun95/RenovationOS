'use client'

import { useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { photosApi, projectsApi, Project } from '@/lib/api'
import { ArrowLeft, Camera } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function UploadPhotoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedProjectId = searchParams.get('projectId')
  
  const [projectId, setProjectId] = useState(preselectedProjectId || '')
  const [description, setDescription] = useState('')
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useState(() => {
    projectsApi.list({ is_active: true }).then(setProjects)
  })
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile || !projectId) return
    
    setError('')
    setIsLoading(true)
    
    try {
      await photosApi.upload(Number(projectId), selectedFile, description || undefined)
      router.push('/photos')
    } catch (err) {
      setError('Failed to upload photo')
      setIsLoading(false)
    }
  }
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/photos" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl font-bold">Upload Photo</h1>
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
            <label className="label">Photo *</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-video rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center gap-2 hover:border-primary-500 transition-colors"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <>
                  <Camera size={48} className="text-gray-400" />
                  <span className="text-gray-500">Tap to select photo</span>
                </>
              )}
            </button>
          </div>
          
          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-[80px]"
              placeholder="Photo description..."
              rows={2}
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !selectedFile || !projectId}
            className="btn-primary w-full"
          >
            {isLoading ? 'Uploading...' : 'Upload Photo'}
          </button>
        </form>
      </div>
    </AppLayout>
  )
}
