export const workflowStages = [
  { value: 'planning', label: 'Planning', labelZh: '规划' },
  { value: 'preparation', label: 'Preparation', labelZh: '准备' },
  { value: 'demolition', label: 'Demolition', labelZh: '拆除' },
  { value: 'construction', label: 'Construction', labelZh: '施工' },
  { value: 'finishing', label: 'Finishing', labelZh: '收尾' },
  { value: 'inspection', label: 'Inspection', labelZh: '验收' },
  { value: 'completed', label: 'Completed', labelZh: '完成' },
] as const

export const issueStatuses = [
  { value: 'open', label: 'Open', labelZh: '待处理', color: 'bg-yellow-500' },
  { value: 'in_progress', label: 'In Progress', labelZh: '处理中', color: 'bg-blue-500' },
  { value: 'resolved', label: 'Resolved', labelZh: '已解决', color: 'bg-green-500' },
  { value: 'closed', label: 'Closed', labelZh: '已关闭', color: 'bg-gray-500' },
] as const

export const getStageLabel = (value: string): string => {
  const stage = workflowStages.find(s => s.value === value)
  return stage?.label || value
}

export const getStatusLabel = (value: string): string => {
  const status = issueStatuses.find(s => s.value === value)
  return status?.label || value
}

export const getStatusColor = (value: string): string => {
  const status = issueStatuses.find(s => s.value === value)
  return status?.color || 'bg-gray-500'
}
