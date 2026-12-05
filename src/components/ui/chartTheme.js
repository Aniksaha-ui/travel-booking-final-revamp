/**
 * Shared Recharts styling so every chart reads as one system on the light
 * surface. Series colors follow the primary palette with accessible accents.
 */
export const CHART_COLORS = {
  primary: '#295cab',
  primaryLight: '#6c93ce',
  primarySoft: '#c1d2eb',
  emerald: '#059669',
  amber: '#d97706',
  rose: '#e11d48',
  cyan: '#0891b2',
  violet: '#7c3aed',
  slate: '#94a3b8',
}

export const CHART_SERIES = ['#295cab', '#059669', '#d97706', '#0891b2', '#7c3aed', '#e11d48', '#6c93ce', '#64748b']

export const chartGridProps = { stroke: '#e2e8f0', strokeDasharray: '3 3', vertical: false }

export const chartAxisTick = { fill: '#64748b', fontSize: 11 }

export const chartAxisProps = { axisLine: false, tickLine: false, tick: chartAxisTick }

export const chartCursor = { fill: 'rgb(15 23 42 / 0.04)' }

export const chartLineCursor = { stroke: '#c1d2eb', strokeDasharray: '4 4' }
