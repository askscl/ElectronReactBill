import React, { useMemo, useState } from 'react'
import { useBilling, groupByMonth, selectByType, sum } from '../context/BillingContext'

export default function MonthlyBill() {
  const { state } = useBilling()
  const grouped = useMemo(() => groupByMonth(state.transactions), [state])
  const months = useMemo(() => Object.keys(grouped).sort((a, b) => (a > b ? -1 : 1)), [grouped])
  const [expanded, setExpanded] = useState({})
  const toggle = (m) => setExpanded(prev => ({ ...prev, [m]: !prev[m] }))

  return (
    <div>
      <h2>月支出清单</h2>
      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">月份</th>
            <th align="right">支出</th>
            <th align="right">支出占比</th>
            <th align="right">支出总和</th>
          </tr>
        </thead>
        <tbody>
          {months.map(m => {
            const list = grouped[m]
            const expenseList = selectByType(list, 'expense')
            const expense = sum(expenseList)
            const totalExpense = sum(selectByType(state.transactions, 'expense'))
            const expensePercent = totalExpense > 0 ? (expense / totalExpense * 100) : 0

            const byCategory = aggregateByExpenseCategory(expenseList)
            const catKeys = Object.keys(byCategory).sort((a, b) => {
              return byCategory[b].amount - byCategory[a].amount
            })

            return (
              <>
                <tr key={m} style={{ borderTop: '1px solid #eee' }}>
                  <td>
                    <button onClick={() => toggle(m)} style={{ marginRight: 8 }}>
                      {expanded[m] ? '收起' : '展开'}
                    </button>
                    {m}
                  </td>
                  <td align="right">{expense.toFixed(2)}</td>
                  <td align="right">{expensePercent.toFixed(2)}%</td>
                  <td align="right">{expense.toFixed(2)}</td>
                </tr>
                {expanded[m] && (
                  <tr>
                    <td colSpan={4} style={{ padding: 0 }}>
                      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse', background: '#fafafa' }}>
                        <thead>
                          <tr>
                            <th align="left" style={{ width: '50%' }}>类别</th>
                            <th align="right" style={{ width: '25%' }}>金额</th>
                            <th align="right" style={{ width: '25%' }}>占比</th>
                          </tr>
                        </thead>
                        <tbody>
                          {catKeys.map(k => {
                            const c = byCategory[k]
                            const percent = expense > 0 ? (c.amount / expense * 100) : 0
                            return (
                              <tr key={k} style={{ borderTop: '1px solid #eee' }}>
                                <td>{k || '未分类'}</td>
                                <td align="right" style={{ color: 'crimson' }}>
                                  -{Number(c.amount).toFixed(2)}
                                </td>
                                <td align="right" style={{ color: '#666' }}>
                                  {percent.toFixed(2)}%
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function aggregateByCategory(list) {
  return list.reduce((acc, t) => {
    const key = t.category || ''
    if (!acc[key]) acc[key] = { income: 0, expense: 0 }
    if (t.type === 'income') acc[key].income += Number(t.amount || 0)
    else acc[key].expense += Number(t.amount || 0)
    return acc
  }, {})
}

function aggregateByExpenseCategory(expenseList) {
  return expenseList.reduce((acc, t) => {
    const key = t.category || ''
    if (!acc[key]) acc[key] = { amount: 0 }
    acc[key].amount += Number(t.amount || 0)
    return acc
  }, {})
}


