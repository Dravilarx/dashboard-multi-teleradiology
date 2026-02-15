import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend
} from 'recharts';
import {
  LayoutDashboard,
  Hospital,
  UserRound,
  Activity,
  Calendar,
  Search,
  Bell,
  TrendingUp,
  Map
} from 'lucide-react';
import dataSummary from './data-summary.json';

const COLORS = ['#38bdf8', '#818cf8', '#c084fc', '#fb7185', '#fbbf24', '#34d399'];

const StatCard = ({ title, value, icon: Icon, trend }) => (
  <div className="glass-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{title}</p>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{value}</h2>
        {trend && (
          <p style={{ color: trend > 0 ? '#3fb950' : '#f85149', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs mes anterior
          </p>
        )}
      </div>
      <div style={{ padding: '0.75rem', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '12px' }}>
        <Icon size={24} color="var(--accent-primary)" />
      </div>
    </div>
  </div>
);

function App() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '10px' }}></div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.5px' }}>DASH <span className="gradient-text">MR</span></h1>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Resumen General' },
            { id: 'centers', icon: Hospital, label: 'Centros / Sedes' },
            { id: 'radiologists', icon: UserRound, label: 'Radiólogos' },
            { id: 'analytics', icon: TrendingUp, label: 'Producción Semanal' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                border: 'none',
                background: activeTab === item.id ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                color: activeTab === item.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
              }}
            >
              <item.icon size={20} />
              <span style={{ fontWeight: activeTab === item.id ? '600' : '400' }}>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.25rem' }}>Control <span className="gradient-text">Radiológico</span></h1>
            <p style={{ color: 'var(--text-secondary)' }}>Análisis de producción y carga de trabajo según "TOTAL 2026".</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Search size={18} color="var(--text-secondary)" />
              <input type="text" placeholder="Buscar médico o sede..." style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none' }} />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="stat-grid">
          <StatCard title="Informes Validados" value={dataSummary.totalExams.toLocaleString()} icon={Activity} trend={12.5} />
          <StatCard title="Sedes Operativas" value={dataSummary.byCenter.length} icon={Map} />
          <StatCard title="Médicos Validadores" value={dataSummary.topRadiologistNames.length} icon={UserRound} />
          <StatCard title="Producción Promedio" value={Math.round(dataSummary.totalExams / 52).toLocaleString()} icon={TrendingUp} />
        </div>

        {/* Weekly Production Chart - Requested Feature */}
        <div className="glass-card" style={{ marginBottom: '2rem', height: '450px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontWeight: '600' }}>Producción Semanal por Médico Validador</h3>
            <div className="badge badge-blue">Últimas 10 Semanas</div>
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={dataSummary.weeklyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#161b22', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              {dataSummary.topRadiologistNames.map((name, index) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#161b22' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Other Analysis Grid */}
        <div className="chart-grid">
          <div className="glass-card" style={{ height: '400px' }}>
            <h3 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>Volumen por Modalidad</h3>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={dataSummary.byModalityExport}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataSummary.byModalityExport.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#161b22', border: '1px solid var(--glass-border)', borderRadius: '12px' }} />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card" style={{ height: '400px' }}>
            <h3 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>Carga por Centro / Sede</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {dataSummary.byCenter.sort((a, b) => b.count - a.count).slice(0, 5).map((center, idx) => (
                <div key={center.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                    <span>{center.name}</span>
                    <span style={{ fontWeight: 'bold' }}>{center.count.toLocaleString()}</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${(center.count / dataSummary.byCenter[0].count) * 100}%`,
                      background: `linear-gradient(90deg, ${COLORS[idx % COLORS.length]}, #fff2)`,
                      borderRadius: '4px'
                    }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
