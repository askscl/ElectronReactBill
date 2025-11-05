# 账单管理应用

一个基于 Electron + React 的个人账单管理应用，帮助用户轻松记录、管理和分析个人财务数据。

## 功能特点

- 📊 **数据可视化**：提供直观的图表展示，包括饼图和折线图
- 💰 **收支管理**：记录和管理收入与支出
- 📅 **时间维度分析**：支持按月、按年查看账单数据
- 🏷️ **分类统计**：按类别统计收支情况
- 💾 **本地存储**：数据保存在本地，保护隐私
- 🎨 **美观界面**：现代化UI设计，提供良好的用户体验

## 应用界面

应用包含以下主要功能页面：

- **仪表盘**：展示总收入、总支出、净额等关键指标，以及最近12个月的净额走势和当月支出类别占比
- **收入**：管理所有收入记录
- **支出**：管理所有支出记录
- **月支出清单**：按月查看支出明细
- **年支出清单**：按年查看支出明细
- **流动账单**：查看资金流动情况

## 技术栈

- **前端框架**：React 19
- **桌面应用**：Electron 39
- **构建工具**：Vite
- **状态管理**：React Context + useReducer
- **数据存储**：localStorage

## 安装与运行

### 环境要求

- Node.js (推荐 v22.12)
- pnpm (推荐 10.20) 或 npm

### 安装依赖

```bash
pnpm install
```

### 开发模式运行

```bash
pnpm dev
```

### 构建生产版本

```bash
pnpm build
```

### 运行生产版本

```bash
pnpm start
```

## 项目结构

```
ElectronReactBill/
├── electron/               # Electron 主进程相关
│   ├── main.js            # Electron 主进程入口
│   └── preload.js         # 预加载脚本
├── src/                   # React 源代码
│   ├── components/        # React 组件
│   │   └── PieChart.jsx   # 饼图组件
│   ├── context/           # React Context
│   │   └── BillingContext.jsx  # 账单数据上下文
│   └── pages/             # 页面组件
│       ├── Dashboard.jsx  # 仪表盘
│       ├── IncomeTable.jsx  # 收入表格
│       ├── ExpenseTable.jsx  # 支出表格
│       ├── MonthlyBill.jsx   # 月账单
│       ├── YearlyBill.jsx    # 年账单
│       └── Cashflow.jsx      # 流动账单
├── index.html             # HTML 模板
├── package.json           # 项目配置
└── vite.config.js         # Vite 配置
```

## 数据模型

应用中的每条账单记录包含以下字段：

- `id`: 唯一标识符
- `type`: 类型（收入/支出）
- `date`: 日期（YYYY-MM-DD格式）
- `category`: 类别（如餐饮、交通、工资等）
- `description`: 描述
- `amount`: 金额

## 开发说明

- 应用使用 React Context 进行状态管理，所有账单数据存储在 localStorage 中
- 开发环境下，应用会自动生成模拟数据，包括收入和支出记录
- 应用支持添加、删除账单记录，以及按类别和时间维度进行统计分析
- 图表使用原生 Canvas API 实现，无需额外依赖

## 许可证

ISC
