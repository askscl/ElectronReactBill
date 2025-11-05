import React, { useMemo } from 'react'
import { useBilling, groupByYear, selectByType, sum } from '../context/BillingContext'

export default function YearlyBill() {
  const { state } = useBilling()
  const grouped = useMemo(() => groupByYear(state.transactions), [state])
  const years = useMemo(() => Object.keys(grouped).sort((a, b) => (a > b ? -1 : 1)), [grouped])

  return (
    <div>
      <h2>年支出清单</h2>
      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">年份</th>
            <th align="right">支出总额</th>
          </tr>
        </thead>
        <tbody>
          {years.map(y => {
            const list = grouped[y]
            const expense = sum(selectByType(list, 'expense'))

            const byCategory = aggregateByCategory(list)
            const catKeys = Object.keys(byCategory).sort((a, b) => {
              // 按支出金额降序排序
              return byCategory[b].expense - byCategory[a].expense
            })

            return (
              <>
                <tr key={y} style={{ borderTop: '1px solid #eee' }}>
                  <td>{y}</td>
                  <td align="right" style={{ color: 'crimson' }}>{expense.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colSpan={2} style={{ padding: 0 }}>
                    <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse', background: '#fafafa' }}>
                      <thead>
                        <tr>
                          <th align="left" style={{ width: '60%' }}>支出类别</th>
                          <th align="right" style={{ width: '40%' }}>金额</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catKeys.flatMap(k => {
                          const c = byCategory[k]
                          // 只显示支出项目
                          if (c.expense > 0) return [{ key: `${k}-expense`, cat: k, amount: c.expense }]
                          return []
                        }).map(r => (
                          <tr key={r.key} style={{ borderTop: '1px solid #eee' }}>
                            <td>{r.cat || '未分类'}</td>
                            <td align="right" style={{ color: 'crimson' }}>
                              -{Number(r.amount).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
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
    // 只统计支出
    if (t.type === 'expense') {
      const key = t.category || ''
      if (!acc[key]) acc[key] = { expense: 0 }
      acc[key].expense += Number(t.amount || 0)
    }
    return acc
  }, {})
}


