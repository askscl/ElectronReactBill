import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'

const BillingContext = createContext(null)

function loadInitialState() {
  try {
    const raw = localStorage.getItem('billing_state_v1')
    if (raw) return JSON.parse(raw)
  } catch {}
  return {
    transactions: generateMockData() // { id, type: 'income'|'expense', date: 'YYYY-MM-DD', category, description, amount:number }
  }
}

function persistState(state) {
  try {
    localStorage.setItem('billing_state_v1', JSON.stringify(state))
  } catch {}
}

function billingReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const tx = { ...action.payload, id: crypto.randomUUID() }
      return { ...state, transactions: [tx, ...state.transactions] }
    }
    case 'remove': {
      const id = action.payload
      return { ...state, transactions: state.transactions.filter(t => t.id !== id) }
    }
    case 'reset': {
      return { transactions: [] }
    }
    case 'regenerate': {
      return { transactions: generateMockData() }
    }
    case 'resetIncome': {
      return { transactions: state.transactions.filter(t => t.type !== 'income') }
    }
    case 'regenerateIncome': {
      return { transactions: [...state.transactions.filter(t => t.type !== 'income'), ...generateMockIncomeData()] }
    }
    case 'resetExpense': {
      return { transactions: state.transactions.filter(t => t.type !== 'expense') }
    }
    case 'regenerateExpense': {
      return { transactions: [...state.transactions.filter(t => t.type !== 'expense'), ...generateMockExpenseData()] }
    }
    default:
      return state
  }
}

export function BillingProvider({ children }) {
  const [state, dispatch] = useReducer(billingReducer, undefined, loadInitialState)

  useEffect(() => {
    persistState(state)
  }, [state])

  const api = useMemo(() => ({
    state,
    addTransaction: (tx) => dispatch({ type: 'add', payload: sanitizeTx(tx) }),
    removeTransaction: (id) => dispatch({ type: 'remove', payload: id }),
    resetTransactions: () => dispatch({ type: 'reset' }),
    regenerateTransactions: () => dispatch({ type: 'regenerate' }),
    resetIncomeTransactions: () => dispatch({ type: 'resetIncome' }),
    regenerateIncomeTransactions: () => dispatch({ type: 'regenerateIncome' }),
    resetExpenseTransactions: () => dispatch({ type: 'resetExpense' }),
    regenerateExpenseTransactions: () => dispatch({ type: 'regenerateExpense' })
  }), [state])

  return (
    <BillingContext.Provider value={api}>
      {children}
    </BillingContext.Provider>
  )
}

export function useBilling() {
  const ctx = useContext(BillingContext)
  if (!ctx) throw new Error('useBilling must be used within BillingProvider')
  return ctx
}

function sanitizeTx(tx) {
  const amount = Number(tx.amount || 0)
  return {
    id: tx.id,
    type: tx.type === 'income' ? 'income' : 'expense',
    date: tx.date || new Date().toISOString().slice(0, 10),
    category: tx.category || '',
    description: tx.description || '',
    amount: isNaN(amount) ? 0 : Math.max(0, amount)
  }
}

// selectors
export function selectByType(transactions, type) {
  return transactions.filter(t => t.type === type)
}

export function sum(transactions) {
  return transactions.reduce((acc, t) => acc + Number(t.amount || 0), 0)
}

export function groupByMonth(transactions) {
  return transactions.reduce((map, t) => {
    const k = t.date?.slice(0, 7) || '未知'
    map[k] ||= []
    map[k].push(t)
    return map
  }, {})
}

export function groupByYear(transactions) {
  return transactions.reduce((map, t) => {
    const k = t.date?.slice(0, 4) || '未知'
    map[k] ||= []
    map[k].push(t)
    return map
  }, {})
}

export function sortByDateDesc(transactions) {
  return [...transactions].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
}

export function sortByDateAsc(transactions) {
  return [...transactions].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

function generateMockIncomeData() {
  const categoriesIncome = ['工资', '奖金', '理财收益', '副业']

  const today = new Date()
  const months = [0, 1, 2].map(i => firstDayOfMonth(offsetMonth(today, -i))) // 本月、上月、上上月

  const out = []
  for (const firstDay of months) {
    // 收入：每月 4-6 笔
    const incomeCount = 4 + Math.floor(Math.random() * 3)
    for (let i = 0; i < incomeCount; i++) {
      out.push({
        id: crypto.randomUUID(),
        type: 'income',
        date: formatDate(addDays(firstDay, 2 + i * 5)),
        category: pick(categoriesIncome),
        description: '模拟收入',
        amount: Math.floor(10 + Math.random() * 90) // 每笔收入不大于100
      })
    }
  }
  return sortByDateDesc(out)
}

function generateMockExpenseData() {
  const categoriesExpense = ['餐饮', '交通', '房租', '水电', '购物', '娱乐', '医疗', '通讯']

  const today = new Date()
  const months = [0, 1, 2].map(i => firstDayOfMonth(offsetMonth(today, -i))) // 本月、上月、上上月

  const out = []
  for (const firstDay of months) {
    // 支出：每月 8-12 笔（不含房租）
    const expenseCount = 8 + Math.floor(Math.random() * 5)
    for (let j = 0; j < expenseCount; j++) {
      // 避免选择房租类别
      const expenseCategoriesWithoutRent = categoriesExpense.filter(cat => cat !== '房租')
      out.push({
        id: crypto.randomUUID(),
        type: 'expense',
        date: formatDate(addDays(firstDay, 1 + j * 3)),
        category: pick(expenseCategoriesWithoutRent),
        description: '模拟支出',
        amount: Math.floor(10 + Math.random() * 90) // 每笔支出不大于100
      })
    }

    // 房租：每月固定一笔
    out.push({
      id: crypto.randomUUID(),
      type: 'expense',
      date: formatDate(firstDay), // 每月1号
      category: '房租',
      description: '月租金',
      amount: 50 // 房租固定为每月50
    })
  }
  return sortByDateDesc(out)
}

function generateMockData() {
  const categoriesIncome = ['工资', '奖金', '理财收益', '副业']
  const categoriesExpense = ['餐饮', '交通', '房租', '水电', '购物', '娱乐', '医疗', '通讯']

  const today = new Date()
  const months = [0, 1, 2].map(i => firstDayOfMonth(offsetMonth(today, -i))) // 本月、上月、上上月

  const out = []
  for (const firstDay of months) {
    // 收入：每月 4-6 笔
    const incomeCount = 4 + Math.floor(Math.random() * 3)
    for (let i = 0; i < incomeCount; i++) {
      out.push({
        id: crypto.randomUUID(),
        type: 'income',
        date: formatDate(addDays(firstDay, 2 + i * 5)),
        category: pick(categoriesIncome),
        description: '模拟收入',
        amount: Math.floor(2000 + Math.random() * 5000)
      })
    }

    // 支出：每月 8-12 笔（不含房租）
    const expenseCount = 8 + Math.floor(Math.random() * 5)
    for (let j = 0; j < expenseCount; j++) {
      // 避免选择房租类别
      const expenseCategoriesWithoutRent = categoriesExpense.filter(cat => cat !== '房租')
      out.push({
        id: crypto.randomUUID(),
        type: 'expense',
        date: formatDate(addDays(firstDay, 1 + j * 3)),
        category: pick(expenseCategoriesWithoutRent),
        description: '模拟支出',
        amount: Math.floor(20 + Math.random() * 80)
      })
    }
    
    // 房租：每月固定一笔
    out.push({
      id: crypto.randomUUID(),
      type: 'expense',
      date: formatDate(firstDay), // 每月1号
      category: '房租',
      description: '月租金',
      amount: 800 // 房租固定为每月800
    })
  }
  return sortByDateDesc(out)
}

function offsetMonth(date, delta) {
  const d = new Date(date)
  d.setMonth(d.getMonth() + delta)
  return d
}

function firstDayOfMonth(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), 1)
  return d
}

function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function round2(n) {
  return Math.floor(n) + 0.00
}


