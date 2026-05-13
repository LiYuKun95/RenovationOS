'use client'

import { useEffect, useState } from 'react'
import { photosApi, Photo } from '@/lib/api'
import { Camera, Plus } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const data = await photosApi.list()
        setPhotos(data)
      } catch (err) {
        console.error('Failed to fetch photos:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchPhotos()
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
          <h1 className="text-2xl font-bold">Photos</h1>
          <Link href="/photos/upload" className="btn-primary">
            <Plus size={20} className="mr-2" />
            Upload
          </Link>
        </div>
        
        {photos.length === 0 ? (
          <div className="card text-center py-12">
            <Camera size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-medium mb-2">No photos yet</h2>
            <p className="text-gray-500 mb-6">Upload site photos</p>
            <Link href="/photos/upload" className="btn-primary">
              <Plus size={20} className="mr-2" />
              Upload Photo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href={`/photos/${photo.id}`}
                className="card aspect-square p-0 overflow-hidden"
              >
                <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <Camera size={32} className="text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
