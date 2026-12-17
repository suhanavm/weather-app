import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { convertTemperature } from '../utils/units'

function ChartTooltip({ active, payload, label, unit, kind }) {
  if (!active || !payload || payload.length === 0) return null
  const value = payload[0]?.value

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-medium text-slate-700 dark:text-slate-200">{label}</p>
      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
        {kind === 'temperature'
          ? `${value}°${unit}`
          : `${value}% chance of rain`}
      </p>
    </div>
  )
}

const axisTick = { fill: 'currentColor', fontSize: 11 }
const gridStroke = { stroke: 'currentColor', strokeOpacity: 0.18 }

export default function ForecastCharts({ items, units }) {
  const prefersReducedMotion = usePrefersReducedMotion()

  const data = useMemo(() => {
    if (!Array.isArray(items)) return []
    return items.map((item) => {
      const converted = convertTemperature(item.temp, units.temperature)
      return {
        time: item.timeLabel,
        temperature: converted === null ? null : Math.round(converted),
        rain: Number.isFinite(item.pop) ? item.pop : 0,
      }
    })
  }, [items, units.temperature])

  if (data.length === 0) return null

  return (
    <section
      aria-label="Forecast charts"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Forecast charts
      </h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Next 24 hours. Values update with your temperature unit.
      </p>

      <div className="mt-5 space-y-6">
        <figure>
          <figcaption>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Temperature trend
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Degrees {units.temperature} by time of day
            </p>
          </figcaption>
          <div
            aria-hidden="true"
            className="mt-3 h-44 w-full text-slate-500 dark:text-slate-400"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
              >
                <CartesianGrid vertical={false} {...gridStroke} />
                <XAxis
                  dataKey="time"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                  tickMargin={8}
                />
                <YAxis
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  domain={['auto', 'auto']}
                  tickFormatter={(value) => `${value}°`}
                />
                <Tooltip
                  cursor={{ stroke: '#94a3b8', strokeDasharray: '4 4' }}
                  content={
                    <ChartTooltip
                      unit={units.temperature}
                      kind="temperature"
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 2, fill: '#ffffff' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={!prefersReducedMotion}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </figure>

        <figure>
          <figcaption>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Rain probability
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chance of rain by time of day
            </p>
          </figcaption>
          <div
            aria-hidden="true"
            className="mt-3 h-40 w-full text-slate-500 dark:text-slate-400"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
              >
                <CartesianGrid vertical={false} {...gridStroke} />
                <XAxis
                  dataKey="time"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                  tickMargin={8}
                />
                <YAxis
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  domain={[0, 100]}
                  ticks={[0, 50, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  cursor={{ fill: '#94a3b8', fillOpacity: 0.12 }}
                  content={<ChartTooltip kind="rain" />}
                />
                <Bar
                  dataKey="rain"
                  name="Rain chance"
                  fill="#0ea5e9"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={!prefersReducedMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>

      <table className="sr-only">
        <caption>
          Next 24 hour forecast: temperature in degrees {units.temperature} and
          chance of rain.
        </caption>
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Temperature</th>
            <th scope="col">Rain chance</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={`${row.time}-${index}`}>
              <th scope="row">{row.time}</th>
              <td>{row.temperature}°{units.temperature}</td>
              <td>{row.rain}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
