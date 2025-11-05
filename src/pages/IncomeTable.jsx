import React, { useMemo, useState } from 'react'
import { useBilling, selectByType, sum, sortByDateDesc } from '../context/BillingContext'

export default function IncomeTable() {
  const { state, addTransaction, removeTransaction, resetTransactions, regenerateTransactions, resetIncomeTransactions, regenerateIncomeTransactions } = useBilling()
  const incomes = useMemo(() => sortByDateDesc(selectByType(state.transactions, 'income')), [state])
  const total = useMemo(() => sum(incomes), [incomes])

  const [form, setForm] = useState({ date: today(), category: '', description: '', amount: '' })

  function onSubmit(e) {
    e.preventDefault()
    if (!form.amount) return
    addTransaction({ ...form, type: 'income' })
    setForm({ date: today(), category: '', description: '', amount: '' })
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>收入</h2>
        <div>
          <button onClick={resetIncomeTransactions} style={{ marginRight: 8 }}>清空收入数据</button>
          <button onClick={regenerateIncomeTransactions}>重新生成收入</button>
        </div>
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        <input placeholder="类别" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
        <input placeholder="说明" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <input type="number" placeholder="金额" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
        <button type="submit">新增收入</button>
      </form>

      <table width="100%" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">日期</th>
            <th align="left">类别</th>
            <th align="left">说明</th>
            <th align="right">金额</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {incomes.map(row => (
            <tr key={row.id} style={{ borderTop: '1px solid #eee' }}>
              <td>{row.date}</td>
              <td>{row.category}</td>
              <td>{row.description}</td>
              <td align="right">{Number(row.amount).toFixed(2)}</td>
              <td><button onClick={() => removeTransaction(row.id)}>删除</button></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ borderTop: '2px solid #ddd' }}>
            <td colSpan={3} align="right"><strong>合计</strong></td>
            <td align="right"><strong>{total.toFixed(2)}</strong></td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function today() {
  return new Date().toISOString().slice(0, 10)
}


