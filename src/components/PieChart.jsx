import React, { useState, useEffect } from 'react'

function pieColor(i) {
  const palette = ['#1677ff', '#13c2c2', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#eb2f96', '#2f54eb']
  return palette[i % palette.length]
}

function PieChart({ data, initialSize = 200, wrapperId }) {
  const [size, setSize] = useState(initialSize)
  const [hover, setHover] = React.useState(null)
  const [wrapperWidth, setWrapperWidth] = useState(0)

  useEffect(() => {
    const handleResize = () => {
      // 更新饼图大小
      const container = document.getElementById('pie-chart-container')
      if (container) {
        const width = container.clientWidth
        // 根据父容器宽度调整饼图大小
        // 不再考虑图例显示状态，因为图例会在可能重叠时自动隐藏
        const availableWidth = width * 0.9
        const newSize = Math.max(180, Math.min(availableWidth, 300))
        setSize(newSize)
      }

      // 更新父容器宽度
      if (wrapperId) {
        const wrapper = document.getElementById(wrapperId)
        if (wrapper) {
          setWrapperWidth(wrapper.clientWidth)
        }
      }
    }

    handleResize() // 初始化宽度
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [wrapperId])

  // 根据父容器宽度和饼图大小决定是否显示图例
  // 确保不会出现重叠
  // 使用更保守的边界值，留出更多空间
  const showLegend = wrapperWidth > 600 && size < wrapperWidth * 0.45;

  // 控制图例显示/隐藏
  useEffect(() => {
    const legend = document.getElementById('pie-chart-legend');
    if (legend) {
      legend.style.display = showLegend ? 'block' : 'none';
    }
  }, [showLegend]);

  const total = data.reduce((a, b) => a + b.value, 0)
  const cx = size / 2
  const cy = size / 2
  const r = (size / 2) - 6
  let startAngle = -Math.PI / 2

  const arcs = data.map((d, i) => {
    const angle = total > 0 ? (d.value / total) * Math.PI * 2 : 0
    const endAngle = startAngle + angle
    const large = angle > Math.PI ? 1 : 0
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
    const mid = (startAngle + endAngle) / 2
    const lx = cx + (r * 0.6) * Math.cos(mid)
    const ly = cy + (r * 0.6) * Math.sin(mid)
    const tx = cx + (r * 0.85) * Math.cos(mid)
    const ty = cy + (r * 0.85) * Math.sin(mid)
    startAngle = endAngle
    return { path, color: pieColor(i), label: d.name, value: d.value, percent: total ? (d.value / total) * 100 : 0, lx, ly, tx, ty }
  })

  return (
    <div id="pie-chart-container" style={{ width: '100%', display: 'flex', justifyContent: 'center', position: 'relative' }}>
      <svg width={size} height={size}>
      <circle cx={cx} cy={cy} r={r} fill="#f5f5f5" />
      {arcs.map((a, i) => (
        <g key={i}
           onMouseMove={() => setHover({ i })}
           onMouseLeave={() => setHover(null)}
        >
          <path d={a.path} fill={a.color} stroke="#fff" strokeWidth={hover?.i === i ? 2 : 1} />
          {a.percent > 5 && (
            <text x={a.lx} y={a.ly} fontSize="10" textAnchor="middle" fill="#fff">{`${a.percent.toFixed(0)}%`}</text>
          )}
          {hover?.i === i && (
            <g pointerEvents="none">
              <line x1={cx} y1={cy} x2={a.tx} y2={a.ty} stroke={a.color} opacity="0.6" />
            </g>
          )}
        </g>
      ))}
      </svg>

      {/* 使用HTML元素而不是SVG元素来显示悬浮提示，这样可以更好地控制z-index */}
      {hover !== null && (() => {
        const a = arcs[hover.i]
        const label = `${a.label}: ${a.value.toFixed(2)} (${a.percent.toFixed(0)}%)`

        // 计算悬浮提示位置
        let left = a.tx
        let top = a.ty

        // 获取容器元素的位置
        const container = document.getElementById('pie-chart-container')
        if (!container) return null

        // 往外再偏移一些
        const dx = a.tx - cx
        const dy = a.ty - cy
        const len = Math.max(1, Math.hypot(dx, dy))
        left += (dx / len) * 8
        top += (dy / len) * 8

        // 获取容器的实际尺寸和SVG元素的位置
        const rect = container.getBoundingClientRect()
        const svgElement = container.querySelector('svg')
        const svgRect = svgElement ? svgElement.getBoundingClientRect() : { left: 0, top: 0 }

        // 计算相对于容器的偏移量
        const offsetX = svgRect.left - rect.left
        const offsetY = svgRect.top - rect.top

        // 估算悬浮提示的尺寸
        const approxWidth = Math.max(80, Math.min(260, label.length * 6.5))
        const approxHeight = 24

        // 调整避免越界
        if (left + approxWidth > size) {
          left = size - approxWidth - 8
        }

        if (left < 8) {
          left = 8
        }

        if (top - approxHeight < 8) {
          top = 8 + approxHeight
        }

        if (top > size - 8) {
          top = size - 8
        }

        return (
          <div
            style={{
              position: 'absolute',
              left: `${offsetX + left}px`,
              top: `${offsetY + top - approxHeight + 4}px`,
              background: '#1f1f1f',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              pointerEvents: 'none',
              zIndex: 1000,
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
            }}
          >
            {label}
          </div>
        )
      })()}
    </div>
  )
}

export default PieChart
