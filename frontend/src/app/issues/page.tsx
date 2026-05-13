'use client'

import { useEffect, useState } from 'react'
import { issuesApi, Issue } from '@/lib/api'
import { getStatusLabel, getStatusColor } from '@/lib/constants'
import { AlertCircle, Plus } from 'lucide-react'
import Link from 'next/link'
import AppLayout from '@/components/AppLayout'

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const data = await issuesApi.list()
        setIssues(data)
      } catch (err) {
        console.error('Failed to fetch issues:', err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchIssues()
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
  
  const openIssues = issues.filter(i => i.status !== 'closed' && i.status !== 'resolved')
  const resolvedIssues = issues.filter(i => i.status === 'resolved' || i.status === 'closed')
  
  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Issues</h1>
          <Link href="/issues/new" className="btn-primary">
            <Plus size={20} className="mr-2" />
            New
          </Link>
        </div>
        
        {issues.length === 0 ? (
          <div className="card text-center py-12">
            <AlertCircle size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-medium mb-2">No issues yet</h2>
            <p className="text-gray-500 mb-6">Report construction issues</p>
            <Link href="/issues/new" className="btn-primary">
              <Plus size={20} className="mr-2" />
              Report Issue
            </Link>
          </div>
        ) : (
          <>
            {openIssues.length > 0 && (
              <section>
                <h2 className="font-medium text-gray-500 mb-3">Open Issues</h2>
                <div className="space-y-2">
                  {openIssues.map((issue) => (
                    <Link
                      key={issue.id}
                      href={`/issues/${issue.id}`}
                      className="card block"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${getStatusColor(issue.status)}`} />
                        <span className="font-medium">{issue.title}</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{getStatusLabel(issue.status)}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            
            {resolvedIssues.length > 0 && (
              <section>
                <h2 className="font-medium text-gray-500 mb-3">Resolved</h2>
                <div className="space-y-2">
                  {resolvedIssues.map((issue) => (
                    <Link
                      key={issue.id}
                      href={`/issues/${issue.id}`}
                      className="card block opacity-60"
                    >
                      <span className="line-through text-gray-500">{issue.title}</span>
                    </Link>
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
