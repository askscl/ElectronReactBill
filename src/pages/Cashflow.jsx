import React, { useMemo } from 'react'
import { useBilling, sortByDateDesc, sortByDateAsc } from '../context/BillingContext'

export default function Cashflow() {
  const { state } = useBilling()
  const rows = useMemo(() => sortByDateDesc(state.transactions), [state])
  // 为了逆序计算余额，我们需要按日期升序排序的交易记录
  const ascRows = useMemo(() => sortByDateAsc(state.transactions), [state])
  
  // 预先计算所有交易的余额
  const balanceMap = useMemo(() => {
    const map = {}
    let running = 0
    ascRows.forEach(row => {
      running += (row.type === 'income' ? 1 : -1) * Number(row.amount || 0)
      map[row.id] = running
    })
    return map
  }, [ascRows])

  return (
    <div>
      <h2>流动账单</h2>
      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">日期</th>
            <th align="left">类型</th>
            <th align="left">类别</th>
            <th align="left">说明</th>
            <th align="right">金额</th>
            <th align="right">余额</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            return (
              <tr key={row.id} style={{ borderTop: '1px solid #eee' }}>
                <td>{row.date}</td>
                <td>{row.type === 'income' ? '收入' : '支出'}</td>
                <td>{row.category}</td>
                <td>{row.description}</td>
                <td align="right" style={{ color: row.type === 'income' ? 'green' : 'crimson' }}>
                  {row.type === 'income' ? '+' : '-'}{Number(row.amount).toFixed(2)}
                </td>
                <td align="right">{balanceMap[row.id].toFixed(2)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}


