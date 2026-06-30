import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { BarChart3, TrendingUp, Calendar, AlertTriangle, Plus, ShieldAlert, Sparkles, CloudSun, CheckCircle } from 'lucide-react';
import { getDashboardIntelligence, addMilkLog } from '../services/dashboardService';
import type { DashboardData } from '../services/dashboardService';
import { getAnimals } from '../services/animalService';
import type { Animal } from '../services/animalService';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [newLogYield, setNewLogYield] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [animalsList, intelData] = await Promise.all([
          getAnimals(),
          getDashboardIntelligence(),
        ]);
        setAnimals(animalsList);
        setDashboardData(intelData);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleAddMilkLog = async (e: FormEvent) => {
    e.preventDefault();
    if (!newLogYield || isNaN(Number(newLogYield)) || !dashboardData) return;
    
    try {
      const updatedHistory = await addMilkLog(parseFloat(newLogYield));
      setDashboardData({
        ...dashboardData,
        milkProduction: {
          ...dashboardData.milkProduction,
          todayProduction: parseFloat(newLogYield),
          history: updatedHistory,
        }
      });
      setNewLogYield('');
      setShowLogModal(false);
    } catch (err) {
      console.error('Error logging daily yield:', err);
    }
  };

  if (loading || !dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-700 rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500">Loading AI Farm Intelligence Dashboard...</p>
      </div>
    );
  }

  const {
    herdHealthScore,
    animalsRequiringAttention,
    aiDailySummary,
    vaccinationStatus,
    weatherRisk,
    milkProduction,
    aiRecommendations,
  } = dashboardData;

  // Calculate statistics from animals list
  const cowCount = animals.filter(a => a.species === 'Cow').length;
  const buffaloCount = animals.filter(a => a.species === 'Buffalo').length;
  
  // Earliest vaccination or vet visit calculation
  let earliestVetActionDate = 'Not set';
  let earliestVetActionType = 'No active tasks';
  let daysLeftText = '';
  let daysLeft = 999;

  if (animals.length > 0) {
    let minTime = Infinity;
    for (const animal of animals) {
      if (animal.nextVaccinationDate) {
        const t = new Date(animal.nextVaccinationDate).getTime();
        if (t < minTime) {
          minTime = t;
          earliestVetActionDate = animal.nextVaccinationDate;
          earliestVetActionType = `Vaccinate ${animal.name}`;
        }
      }
      if (animal.nextDewormingDate) {
        const t = new Date(animal.nextDewormingDate).getTime();
        if (t < minTime) {
          minTime = t;
          earliestVetActionDate = animal.nextDewormingDate;
          earliestVetActionType = `Deworm ${animal.name}`;
        }
      }
    }

    if (minTime !== Infinity) {
      const diff = minTime - new Date().setHours(0,0,0,0);
      daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
      if (daysLeft < 0) {
        daysLeftText = `${Math.abs(daysLeft)} days overdue`;
      } else if (daysLeft === 0) {
        daysLeftText = 'Today';
      } else {
        daysLeftText = `In ${daysLeft} days`;
      }
    }
  }

  // SVG Chart drawing calculations

  const chartHeight = 120;
  const chartWidth = 500;
  const padding = 30;
  const maxYield = Math.max(...milkProduction.history.map(l => l.yield), 10) * 1.1;
  const points = milkProduction.history.map((log, index) => {
    const x = padding + (index * (chartWidth - padding * 2) / (milkProduction.history.length - 1 || 1));
    const y = chartHeight - padding - (log.yield * (chartHeight - padding * 2) / maxYield);
    return { x, y, ...log };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1]?.x || chartWidth - padding} ${chartHeight - padding} L ${points[0]?.x || padding} ${chartHeight - padding} Z`;

  return (
    <div className="space-y-8 pb-12 fade-in">
      {/* Upper Grid: Quick KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Total Herd Size", value: animals.length.toString(), desc: `${cowCount} Cows, ${buffaloCount} Buffaloes`, change: "Stable", trend: "neutral", color: "from-emerald-500 to-teal-600" },
          { title: "Average Daily Yield", value: `${milkProduction.weeklyAverage} L`, desc: "Per milking animal average", change: `Today: ${milkProduction.todayProduction} L`, trend: "up", color: "from-brand-600 to-emerald-700" },
          { title: "Herd Health Score", value: `${herdHealthScore}/100`, desc: `${animalsRequiringAttention.length} alert(s) active`, change: herdHealthScore >= 80 ? "Optimal" : (herdHealthScore >= 60 ? "Monitoring" : "Action Needed"), trend: herdHealthScore >= 80 ? "up" : (herdHealthScore >= 60 ? "neutral" : "alert"), color: "from-blue-500 to-indigo-600" },
          { title: "Next Vet Action", value: earliestVetActionDate, desc: earliestVetActionType, change: daysLeftText || "In 4 days", trend: daysLeft < 0 ? "alert" : "neutral", color: "from-amber-500 to-orange-600" }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden transition-all hover:shadow-md">
            <div className="space-y-2">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{kpi.title}</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">{kpi.value}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  kpi.trend === 'up' ? 'bg-emerald-50 text-emerald-700' :
                  kpi.trend === 'alert' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-700'
                }`}>{kpi.change}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{kpi.desc}</p>
            </div>
            <div className="absolute top-0 right-0 w-1 bg-gradient-to-b h-full" style={{ backgroundImage: `linear-gradient(to bottom, var(--tw-gradient-stops))` }}></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Graph & Action Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Custom SVG Line Chart & Milk stats */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-brand-600" />
                  Herd Milk Production History
                </h3>
                <p className="text-xs text-slate-500">Weekly cumulative yields (Liters)</p>
              </div>
              <button 
                onClick={() => setShowLogModal(true)}
                className="bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log Daily Yield
              </button>
            </div>

            {/* Line chart */}
            <div className="relative pt-2">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                {/* Y Axis Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = padding + ratio * (chartHeight - padding * 2);
                  const label = Math.round(maxYield - ratio * maxYield);
                  return (
                    <g key={i}>
                      <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                      <text x={padding - 5} y={y + 4} fill="#94a3b8" fontSize="10" textAnchor="end">{label}L</text>
                    </g>
                  );
                })}

                {/* Area Gradient under curve */}
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#chartGradient)" />

                {/* Main line */}
                <path d={linePath} fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Dots & Labels */}
                {points.map((p, i) => (
                  <g key={i} className="group cursor-pointer">
                    <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#16a34a" strokeWidth="2.5" />
                    <circle cx={p.x} cy={p.y} r="8" fill="#16a34a" fillOpacity="0" className="hover:fill-opacity-10 transition-all" />
                    <text x={p.x} y={p.y - 10} fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition-opacity bg-white px-1">
                      {p.yield}L
                    </text>
                    <text x={p.x} y={chartHeight - 8} fill="#64748b" fontSize="11" fontWeight="medium" textAnchor="middle">
                      {p.day}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            
            {/* Milk statistics row */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-50 text-center">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Today's Yield</span>
                <p className="text-base font-bold text-slate-900">{milkProduction.todayProduction} L</p>
              </div>
              <div className="space-y-1 border-x border-slate-50">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Weekly Average</span>
                <p className="text-base font-bold text-slate-900">{milkProduction.weeklyAverage} L</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Predicted Yield</span>
                <p className="text-base font-bold text-slate-900 flex items-center justify-center gap-1 text-emerald-600">
                  <TrendingUp className="w-4 h-4" />
                  {milkProduction.predictedProduction} L
                </p>
              </div>
            </div>
          </div>

          {/* AI Recommendations Banner */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                AI Daily Summary
              </div>
              <p className="text-slate-700 text-sm leading-relaxed font-semibold">
                {aiDailySummary}
              </p>
            </div>
            
            <div className="border-t border-emerald-100/50 pt-4 space-y-2">
              <h4 className="text-emerald-800 text-xs font-bold uppercase tracking-wider">Key Recommendations</h4>
              <ul className="space-y-2">
                {aiRecommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                    <span className="text-emerald-600 font-extrabold mt-0.5">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right 1 Col: AI Alerts & Calendar */}
        <div className="space-y-6">
          {/* Animals Requiring Attention */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-brand-700" />
                Animals Requiring Attention
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                animalsRequiringAttention.length > 0 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {animalsRequiringAttention.length} Alert(s)
              </span>
            </div>

            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {animalsRequiringAttention.length === 0 ? (
                <div className="flex items-center gap-2.5 p-3.5 rounded-2xl border border-emerald-50 bg-emerald-50/20 text-emerald-850 text-xs">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <p className="font-semibold">All animals are healthy and up-to-date.</p>
                </div>
              ) : (
                animalsRequiringAttention.map((alert, idx) => (
                  <div key={idx} className="flex gap-3 p-3.5 rounded-2xl border border-red-100 bg-red-50/30 text-red-950 text-xs leading-relaxed transition-all hover:scale-[1.01]">
                    <div className="mt-0.5">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <p className="font-semibold">{alert}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Vaccination Status Summary widget */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-600" />
              Deworming & Vaccine Plan
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50/50 rounded-2xl border border-slate-100/50">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 font-semibold uppercase block">Up-to-date</span>
                <span className="text-sm font-extrabold text-emerald-600">{vaccinationStatus.upToDate}</span>
              </div>
              <div className="space-y-0.5 border-x border-slate-100">
                <span className="text-[9px] text-slate-400 font-semibold uppercase block">Due Soon</span>
                <span className="text-sm font-extrabold text-amber-600">{vaccinationStatus.dueSoon}</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 font-semibold uppercase block">Overdue</span>
                <span className="text-sm font-extrabold text-red-600">{vaccinationStatus.overdue}</span>
              </div>
            </div>

            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-slate-100">
              {animals.slice(0, 4).map((evt, idx) => {
                const isOverdue = evt.nextVaccinationDate && new Date(evt.nextVaccinationDate) < new Date();
                return (
                  <div key={idx} className="flex gap-4 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-[9px] font-bold z-10 ${
                      !isOverdue ? 'bg-emerald-100 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-600'
                    }`}>
                      {!isOverdue ? '✓' : idx + 1}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-brand-800 font-bold block">Next Vaccine: {evt.nextVaccinationDate}</span>
                      <h4 className={`text-xs font-bold ${!isOverdue ? 'line-through text-slate-400' : 'text-slate-800'}`}>{evt.name} ({evt.breed})</h4>
                      <p className="text-[11px] text-slate-500 leading-snug">Species: {evt.species}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weather Risk Widget */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-blue-900 flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-blue-600 animate-pulse" />
              Weather & Heat Stress
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/60 border border-white/40 rounded-2xl p-3">
                <span className="text-[10px] text-slate-400 font-semibold block">Temperature</span>
                <p className="text-lg font-bold text-slate-900">{weatherRisk.temperature}°C</p>
              </div>
              <div className="bg-white/60 border border-white/40 rounded-2xl p-3">
                <span className="text-[10px] text-slate-400 font-semibold block">Humidity</span>
                <p className="text-lg font-bold text-slate-900">{weatherRisk.humidity}%</p>
              </div>
            </div>

            <div className="flex justify-between items-center bg-white border border-slate-100 rounded-2xl p-3">
              <span className="text-xs text-slate-600 font-semibold">Heat Stress Risk</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                weatherRisk.heatStressRisk === 'High' ? 'bg-red-50 text-red-700 border border-red-100' :
                weatherRisk.heatStressRisk === 'Moderate' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}>
                {weatherRisk.heatStressRisk === 'High' ? '🔴 High Risk' :
                 weatherRisk.heatStressRisk === 'Moderate' ? '🟡 Moderate Risk' :
                 '🟢 Low Risk'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Milk Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Record Cumulative Milk</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Enter today's total farm milk yield in liters. This helps the AI forecast dairy outputs and alert you to herd abnormalities.
            </p>
            <form onSubmit={handleAddMilkLog} className="space-y-4">
              <div>
                <label className="text-xs text-slate-500 font-semibold block mb-1">Milk Yield (Liters)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  placeholder="e.g. 168.5"
                  value={newLogYield} 
                  onChange={(e) => setNewLogYield(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500" 
                  required
                />
              </div>
              <div className="flex gap-3 justify-end pt-2 text-xs font-semibold">
                <button 
                  type="button" 
                  onClick={() => setShowLogModal(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-brand-700 hover:bg-brand-800 text-white px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

