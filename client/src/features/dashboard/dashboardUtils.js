export const severityGroups = ['Critical', 'High', 'Medium', 'Low']
export const statusGroups = ['Open', 'In Progress', 'Resolved', 'Closed']

export function zeroFilledSeries(groups, values = []) {
  const counts = new Map(Array.isArray(values) ? values.map(({ _id, count }) => [_id, count]) : Object.entries(values || {}))
  return groups.map((label) => ({ label, count: counts.get(label) || 0 }))
}
