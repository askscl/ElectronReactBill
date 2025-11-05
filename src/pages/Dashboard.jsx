import React, { useMemo, useState, useEffect } from 'react'
import { useBilling, selectByType, sum, groupByMonth } from '../context/BillingContext'
import PieChart from '../components/PieChart'

export default function Dashboard() {
  const { state } = useBilling()
  const txs = state.transactions
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth)
    }
    
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const incomeTotal = useMemo(() => sum(selectByType(txs, 'income')), [txs])
  const expenseTotal = useMemo(() => sum(selectByType(txs, 'expense')), [txs])
  const netTotal = incomeTotal - expenseTotal

  const grouped = useMemo(() => groupByMonth(txs), [txs])
  const months = useMemo(() => Object.keys(grouped).sort((a, b) => (a > b ? -1 : 1)).slice(0, 6), [grouped])

  // 当月按类别 Top5（合并为单金额列 + 类型列）
  const currentMonthKey = new Date().toISOString().slice(0, 7)
  const currentMonthRows = useMemo(() => {
    const list = grouped[currentMonthKey] || []
    const byCategory = list.reduce((acc, t) => {
      const key = t.category || ''
      if (!acc[key]) acc[key] = { income: 0, expense: 0 }
      if (t.type === 'income') acc[key].income += Number(t.amount || 0)
      else acc[key].expense += Number(t.amount || 0)
      return acc
    }, {})
    const rows = Object.keys(byCategory).flatMap(k => {
      const c = byCategory[k]
      const out = []
      if (c.income > 0) out.push({ key: `${k}-income`, cat: k, type: '收入', amount: c.income })
      if (c.expense > 0) out.push({ key: `${k}-expense`, cat: k, type: '支出', amount: c.expense })
      return out
    })
    return rows.sort((a, b) => b.amount - a.amount).slice(0, 5)
  }, [grouped])

  // 当月支出按类别占比（饼图）
  const currentMonthExpensePie = useMemo(() => {
    const list = grouped[currentMonthKey] || []
    const map = list.filter(t => t.type === 'expense').reduce((acc, t) => {
      const k = t.category || '未分类'
      acc[k] = (acc[k] || 0) + Number(t.amount || 0)
      return acc
    }, {})
    const entries = Object.entries(map).map(([name, value]) => ({ name, value }))
    const total = entries.reduce((a, b) => a + b.value, 0)
    return { entries, total }
  }, [grouped])

  return (
    <div>
      <h2>仪表盘</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: 24 }}>
        <Card title="总收入" value={incomeTotal} color="green" />
        <Card title="总支出" value={expenseTotal} color="crimson" />
        <Card title="净额" value={netTotal} color={netTotal >= 0 ? 'green' : 'crimson'} />
        <Card title="交易笔数" value={txs.length} />
      </div>

      {/* 顶部并排：折线图 + 饼图 */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 420px', minWidth: 320, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginTop: 16, marginBottom: 8 }}>最近12个月净额走势</h3>
          <div style={{ flex: 1 }}>
            <BalanceLineChart data={buildMonthlyNetSeries(grouped, 12)} />
          </div>
        </div>
        <div style={{ flex: '1 1 360px', minWidth: 280, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginTop: 16, marginBottom: 8 }}>当月支出类别占比</h3>
          <div style={{ flex: 1 }}>
            <div id="pie-chart-wrapper" style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
            <PieChart data={currentMonthExpensePie.entries} initialSize={220} wrapperId="pie-chart-wrapper" />
            <div id="pie-chart-legend" style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(255, 255, 255, 0.9)', padding: '8px', borderRadius: '4px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', zIndex: 10 }}>
              {(currentMonthExpensePie.entries.length === 0) && <div style={{ color: '#888' }}>当月暂无支出数据</div>}
              {currentMonthExpensePie.entries.map((e, i) => (
                <div key={e.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ width: 12, height: 12, background: pieColor(i), display: 'inline-block', borderRadius: 2 }}></span>
                  <span style={{ minWidth: 80 }}>{e.name}</span>
                  <span style={{ color: '#666' }}>{e.value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      </div>

      <h3>最近6个月概览</h3>
      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">月份</th>
            <th align="right">收入</th>
            <th align="right">支出</th>
            <th align="right">净额</th>
          </tr>
        </thead>
        <tbody>
          {months.map(m => {
            const list = grouped[m]
            const income = sum(selectByType(list, 'income'))
            const expense = sum(selectByType(list, 'expense'))
            const net = income - expense
            return (
              <tr key={m} style={{ borderTop: '1px solid #eee' }}>
                <td>{m}</td>
                <td align="right">{income.toFixed(2)}</td>
                <td align="right">{expense.toFixed(2)}</td>
                <td align="right" style={{ color: net >= 0 ? 'green' : 'crimson' }}>{net.toFixed(2)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {/* 已上移到顶部并排区域 */}

      <h3 style={{ marginTop: 16 }}>当月按类别 Top5</h3>
      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left" style={{ width: '50%' }}>类别</th>
            <th align="left" style={{ width: '20%' }}>类型</th>
            <th align="right" style={{ width: '30%' }}>金额</th>
          </tr>
        </thead>
        <tbody>
          {currentMonthRows.map(r => (
            <tr key={r.key} style={{ borderTop: '1px solid #eee' }}>
              <td>{r.cat || '未分类'}</td>
              <td>{r.type}</td>
              <td align="right" style={{ color: r.type === '收入' ? 'green' : 'crimson' }}>
                {r.type === '收入' ? '+' : '-'}{r.amount.toFixed(2)}
              </td>
            </tr>
          ))}
          {currentMonthRows.length === 0 && (
            <tr>
              <td colSpan={3} style={{ color: '#888' }}>当月暂无数据</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 已上移到顶部并排区域 */}
    </div>
  )
}

function Card({ title, value, color }) {
  return (
    <div style={{ 
      border: '1px solid #eee', 
      borderRadius: 12, 
      padding: 16, 
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      cursor: 'pointer',
      boxSizing: 'border-box'
    }}>
      <div style={{ fontSize: 13, color: '#666', fontWeight: '500', letterSpacing: '0.5px' }}>{title}</div>
      <div style={{ fontSize: 24, marginTop: 8, color, fontWeight: '600' }}>
        {typeof value === 'number' ? value.toFixed(2) : value}
      </div>
      <div style={{ 
        height: 3, 
        width: '40px', 
        backgroundColor: color || '#1890ff', 
        marginTop: 12,
        borderRadius: 3
      }}></div>
    </div>
  )
}

function buildMonthlyNetSeries(grouped, monthsBack) {
  // 生成最近 N 个月的键，升序排列
  const keysAsc = []
  const now = new Date()
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    keysAsc.push(k)
  }
  
  // 计算每月净额
  const netPoints = keysAsc.map(k => {
    const list = grouped[k] || []
    const income = list.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0)
    const expense = list.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0)
    return { key: k, net: income - expense }
  })
  
  // 逆序计算余额（从最早月份开始累加）
  let balance = 0
  const points = netPoints.map(point => {
    balance += point.net
    return { key: point.key, value: balance }
  })
  
  return points
}

function BalanceLineChart({ data }) {
  if (!data || data.length === 0) return <div style={{ color: '#888' }}>暂无数据</div>

  const [containerWidth, setContainerWidth] = useState(720)
  const height = 270
  const padding = { top: 10, right: 16, bottom: 26, left: 48 }
  
  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('balance-chart-container')
      if (container) {
        const width = container.clientWidth
        setContainerWidth(Math.max(320, Math.min(width, 1200))) // 限制最小宽度和最大宽度
      }
    }
    
    handleResize() // 初始化宽度
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])
  
  const width = containerWidth


  const xs = data.map((_, i) => i)
  const ys = data.map(d => d.value)
  const minY = Math.min(0, Math.min(...ys))
  const maxY = Math.max(0, Math.max(...ys))
  const xScale = i => padding.left + (i * (width - padding.left - padding.right)) / Math.max(1, data.length - 1)
  const yScale = v => {
    if (maxY === minY) return height - padding.bottom
    const t = (v - minY) / (maxY - minY)
    return height - padding.bottom - t * (height - padding.top - padding.bottom)
  }

  const pathD = xs.map((i, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(ys[idx])}`).join(' ')

  // 交互：悬浮提示
  const [hoverIdx, setHoverIdx] = React.useState(null)
  const onMove = (evt) => {
    const pt = evt.nativeEvent.offsetX
    const usable = width - padding.left - padding.right
    const n = Math.max(1, data.length - 1)
    const rel = Math.max(0, Math.min(usable, pt - padding.left))
    const i = Math.round((rel * n) / usable)
    setHoverIdx(Math.max(0, Math.min(data.length - 1, i)))
  }
  const onLeave = () => setHoverIdx(null)

  const yTicks = 4
  const tickVals = Array.from({ length: yTicks + 1 }, (_, i) => minY + (i * (maxY - minY)) / yTicks)

  return (
    <div id="balance-chart-container" style={{ width: '100%', overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
      <svg width={width} height={height} onMouseMove={onMove} onMouseLeave={onLeave} style={{ cursor: 'crosshair' }}>
        <rect x="0" y="0" width={width} height={height} fill="#fff" />
        {tickVals.map((v, i) => (
          <g key={i}>
            <line x1={padding.left} y1={yScale(v)} x2={width - padding.right} y2={yScale(v)} stroke="#eee" />
            <text x={padding.left - 6} y={yScale(v)} textAnchor="end" dominantBaseline="middle" fontSize="10" fill="#666">
              {v.toFixed(0)}
            </text>
          </g>
        ))}

        <path d={pathD} fill="none" stroke="#1677ff" strokeWidth="2" />

        {data.map((d, i) => (
          <g key={d.key}>
            <circle cx={xScale(i)} cy={yScale(d.value)} r="3" fill="#1677ff" />
            <text x={xScale(i)} y={height - 6} fontSize="10" textAnchor="middle" fill="#666">{d.key.slice(2)}</text>
          </g>
        ))}

        {hoverIdx !== null && (
          <g pointerEvents="none">
            <line x1={xScale(hoverIdx)} y1={padding.top} x2={xScale(hoverIdx)} y2={height - padding.bottom} stroke="#999" strokeDasharray="4 4" />
            <circle cx={xScale(hoverIdx)} cy={yScale(ys[hoverIdx])} r="4" fill="#1677ff" stroke="#fff" strokeWidth="2" />
            {(() => {
              const label = `${data[hoverIdx].key}: ${data[hoverIdx].value.toFixed(2)}`
              const approxWidth = Math.max(60, Math.min(240, label.length * 6.5))
              const approxHeight = 24 // 增加高度以确保文本完全可见
              const anchorX = xScale(hoverIdx)
              const anchorY = yScale(ys[hoverIdx])
              
              // 计算悬浮提示位置，确保在可见区域内
              let tx = anchorX + 8
              let ty = anchorY - 10
              
              // 检查右侧边界
              if (tx + approxWidth > width - padding.right) {
                tx = anchorX - approxWidth - 8
              }
              
              // 检查左侧边界
              if (tx < padding.left) {
                tx = padding.left
              }
              
              // 检查上方边界
              if (ty - approxHeight < padding.top) {
                ty = anchorY + approxHeight + 8
              }
              
              // 检查下方边界
              if (ty > height - padding.bottom) {
                ty = height - padding.bottom - 4
              }
              
              // 确保悬浮提示在可见区域内
              tx = Math.max(padding.left, Math.min(width - padding.right - approxWidth, tx))
              ty = Math.max(padding.top + approxHeight, Math.min(height - padding.bottom, ty))
              
              return (
                <g>
                  <rect x={tx} y={ty - approxHeight + 4} rx="4" ry="4" width={approxWidth} height={approxHeight} fill="#1f1f1f" opacity="0.92" />
                  <text x={tx + 8} y={ty} fontSize="11" fill="#fff">{label}</text>
                </g>
              )
            })()}
          </g>
        )}
      </svg>
    </div>
  )
}

function pieColor(i) {
  const palette = ['#1677ff', '#13c2c2', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#eb2f96', '#2f54eb']
  return palette[i % palette.length]
}



