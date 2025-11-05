import React, { useState, useMemo } from 'react'
import { BillingProvider } from './context/BillingContext'
import Dashboard from './pages/Dashboard'
import IncomeTable from './pages/IncomeTable'
import ExpenseTable from './pages/ExpenseTable'
import MonthlyBill from './pages/MonthlyBill'
import YearlyBill from './pages/YearlyBill'
import Cashflow from './pages/Cashflow'

export default function App() {
  const [tab, setTab] = useState('dashboard')

  return (
    <BillingProvider>
      <div style={{ padding: 24 }}>
        <Nav current={tab} onChange={setTab} />
        <div style={{ marginTop: 16 }}>
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'income' && <IncomeTable />}
          {tab === 'expense' && <ExpenseTable />}
          {tab === 'monthly' && <MonthlyBill />}
          {tab === 'yearly' && <YearlyBill />}
          {tab === 'cashflow' && <Cashflow />}
        </div>
      </div>
    </BillingProvider>
  )
}

function Nav({ current, onChange }) {
  const items = useMemo(() => ([
    { key: 'dashboard', label: '仪表盘' },
    { key: 'income', label: '收入' },
    { key: 'expense', label: '支出' },
    { key: 'monthly', label: '月支出清单' },
    { key: 'yearly', label: '年支出清单' },
    { key: 'cashflow', label: '流动账单' }
  ]), [])

  const currentIndex = items.findIndex(i => i.key === current)
  const containerRef = React.useRef(null)
  const [indicator, setIndicator] = React.useState({ left: 8, width: 0 })

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return
    // 查找当前按钮的 DOM 并对齐指示器
    const btn = el.querySelector(`button[data-key="${current}"]`)
    if (btn) {
      const rect = btn.getBoundingClientRect()
      const crect = el.getBoundingClientRect()
      const left = rect.left - crect.left
      const width = rect.width
      setIndicator({ left, width })
    }
  }, [current])

  React.useEffect(() => {
    const onResize = () => {
      // 触发一次重算
      const el = containerRef.current
      if (!el) return
      const btn = el.querySelector(`button[data-key="${current}"]`)
      if (btn) {
        const rect = btn.getBoundingClientRect()
        const crect = el.getBoundingClientRect()
        setIndicator({ left: rect.left - crect.left, width: rect.width })
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [current])

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          padding: 8,
          borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(22, 119, 255, 0.08), rgba(19, 194, 194, 0.08))',
          border: '1px solid rgba(255,255,255,0.25)',
          boxShadow: '0 6px 24px rgba(0,0,0,0.15), inset 0 0 40px rgba(255,255,255,0.06)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)'
        }}
        ref={containerRef}
      >
        {/* 活动指示器 */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            bottom: 8,
            left: indicator.left + 'px',
            width: Math.max(0, indicator.width) + 'px',
            transition: 'left 220ms cubic-bezier(.2,.8,.2,1), width 220ms cubic-bezier(.2,.8,.2,1)',
            borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(34,197,94,0.28), rgba(16,185,129,0.28))',
            boxShadow: '0 8px 32px rgba(34,197,94,0.28), inset 0 0 24px rgba(255,255,255,0.12)'
          }}
        />

        {items.map((i, idx) => (
          <button
            key={i.key}
            data-key={i.key}
            onClick={() => onChange(i.key)}
            style={{
              position: 'relative',
              zIndex: 1,
              flex: 1,
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.18)',
              background: 'transparent',
              color: current === i.key ? '#16a34a' : '#333',
              textShadow: current === i.key ? 'none' : '0 1px 2px rgba(0,0,0,0.35)',
              fontWeight: 600,
              letterSpacing: '0.2px',
              transition: 'transform 160ms ease, color 160ms ease, box-shadow 160ms ease',
              boxShadow: current === i.key ? 'inset 0 0 0 rgba(0,0,0,0)' : '0 0 0 rgba(0,0,0,0)',
              cursor: 'pointer'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(34,197,94,0.25)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = '0 0 0 rgba(0,0,0,0)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <span style={{ opacity: 0.88 }}>{i.label}</span>
          </button>
        ))}
      </div>

      {/* 渐变光晕 */}
      {/* 全局去除背景效果 */}
    </div>
  )
}



