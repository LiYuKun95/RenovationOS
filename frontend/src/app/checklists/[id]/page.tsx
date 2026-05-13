'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { checklistsApi, Checklist, ChecklistItem } from '@/lib/api'
import { ArrowLeft, Check } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function ChecklistDetailPage() {
  const router = useRouter()
  const params = useParams()
  const checklistId = Number(params.id)
  
  const [checklist, setChecklist] = useState<Checklist | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const data = await checklistsApi.get(checklistId)
        setChecklist(data)
      } catch (err) {
        console.error('Failed to fetch checklist:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchChecklist()
  }, [checklistId])
  
  const handleToggle = async (itemId: number) => {
    if (!checklist) return
    
    try {
      const updatedItem = await checklistsApi.toggleItem(checklistId, itemId)
      setChecklist({
        ...checklist,
        items: checklist.items.map(item => 
          item.id === itemId ? updatedItem : item
        )
      })
    } catch (err) {
      console.error('Failed to toggle item:', err)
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
  
  if (!checklist) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p>Checklist not found</p>
        </div>
      </AppLayout>
    )
  }
  
  const checkedCount = checklist.items.filter(i => i.is_checked).length
  const totalCount = checklist.items.length
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0
  
  const groupedItems = checklist.items.reduce((acc, item) => {
    const category = item.category || 'other'
    if (!acc[category]) acc[category] = []
    acc[category].push(item)
    return acc
  }, {} as Record<string, ChecklistItem[]>)
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <ArrowLeft size={24} />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{checklist.name}</h1>
            <p className="text-sm text-gray-500">
              {checkedCount} of {totalCount} items checked
            </p>
          </div>
        </div>
        
        <div className="card">
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-success-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        
        {Object.entries(groupedItems).map(([category, items]) => (
          <section key={category}>
            <h2 className="font-medium text-gray-500 mb-3 capitalize">{category}</h2>
            <div className="space-y-2">
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleToggle(item.id)}
                  className="card w-full flex items-center gap-3 text-left"
                >
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 ${
                    item.is_checked 
                      ? 'bg-success-500 border-success-500' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}>
                    {item.is_checked && <Check size={14} className="text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className={item.is_checked ? 'line-through text-gray-500' : ''}>
                      {item.item_name}
                    </p>
                    {item.notes && (
                      <p className="text-sm text-gray-400">{item.notes}</p>
                    )}
                  </div>
                  {item.quantity > 1 && (
                    <span className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      x{item.quantity}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppLayout>
  )
}
