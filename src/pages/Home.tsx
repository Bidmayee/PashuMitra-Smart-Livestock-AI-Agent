import { useState } from 'react';
import { Sprout, Activity, Milk, ShieldAlert, Award, ChevronRight, Calculator, Sparkles, TrendingUp, Users } from 'lucide-react';


interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [herdSize, setHerdSize] = useState<number>(10);
  const [currentYield, setCurrentYield] = useState<number>(12); // liters per cow per day

  // AI efficiency math:
  // 15% increase in milk production
  // 35% reduction in disease treatment cost (average treatment cost is $1500 / Rs. 5000 per animal per year)
  const additionalMilk = herdSize * currentYield * 0.15 * 305; // 305 days lactation cycle
  const estimatedProfitIncrease = Math.round(additionalMilk * 50); // Rs. 50 per liter
  const healthcareSavings = Math.round(herdSize * 1500 * 0.35); // Rs. 1500 per animal avg cost * 35% savings

  return (
    <div className="space-y-12 pb-12 fade-in">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-900 to-brand-950 text-white p-8 md:p-12 shadow-xl border border-brand-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full filter blur-3xl opacity-20 -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400 rounded-full filter blur-3xl opacity-10 -ml-20 -mb-20"></div>

        <div className="relative max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-brand-800/60 border border-brand-700/50 px-3 py-1 rounded-full text-brand-300 text-sm font-medium">
            <Sparkles className="w-4 h-4 text-brand-400" />
            AI-Powered Livestock Management
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Empowering Farmers with <span className="text-brand-400">Intelligent Veterinary Insights</span>
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed">
            PashuMitra AI is your pocket veterinarian and farm advisor. Predict health issues early, optimize feeding regimens, and maximize dairy production with state-of-the-art AI.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button 
              onClick={() => onNavigate('AI Assistant')}
              className="bg-white hover:bg-slate-100 text-brand-950 font-bold px-6 py-3 rounded-xl shadow-md transition-all transform hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
            >
              Consult AI Assistant
              <ChevronRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onNavigate('Dashboard')}
              className="bg-brand-800/80 hover:bg-brand-800 text-white font-semibold px-6 py-3 rounded-xl border border-brand-700 transition-all flex items-center gap-2 cursor-pointer"
            >
              View Demo Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Stats Highlight Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users, val: "10,000+", label: "Farmers Empowered" },
          { icon: Activity, val: "94%", label: "Early Detection Rate" },
          { icon: Milk, val: "18%+", label: "Average Yield Boost" },
          { icon: Sprout, val: "30%", label: "Feed Cost Savings" }
        ].map((item, idx) => (
          <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col items-center text-center transition-all hover:shadow-md">
            <div className="bg-brand-50 p-3 rounded-xl text-brand-600 mb-3">
              <item.icon className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{item.val}</span>
            <span className="text-xs text-slate-500 font-medium mt-1">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Core AI Modules section */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">How AI Helps You</h2>
          <p className="text-slate-600">Smart diagnostics and analytical algorithms designed specifically for rural livestock farming.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ShieldAlert,
              title: "Early Illness Alerts",
              desc: "Predict mastitis, milk fever, and indigestion 48 hours before visible symptoms. Prevents loss and expensive vet visits.",
              color: "bg-amber-50 text-amber-600 border-amber-100"
            },
            {
              icon: Sprout,
              title: "AI Feed Optimizer",
              desc: "Upload local crop details and get custom feed mixtures matching lactation cycles, body weight, and pregnancy status.",
              color: "bg-emerald-50 text-emerald-600 border-emerald-100"
            },
            {
              icon: Milk,
              title: "Yield Analysis",
              desc: "Track dairy outputs and detect micro-deviations to pinpoint silent heat cycles, stress factors, or hidden illnesses.",
              color: "bg-blue-50 text-blue-600 border-blue-100"
            },
            {
              icon: Award,
              title: "Pedigree & Breeding",
              desc: "Monitor genetic traits, track vaccination sequences, and forecast calving schedules for healthier herd growth.",
              color: "bg-purple-50 text-purple-600 border-purple-100"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition-all hover:translate-y-[-4px] hover:shadow-md">
              <div className="space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color.split(' ')[0]} ${item.color.split(' ')[1]}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
              <button 
                onClick={() => onNavigate('AI Assistant')}
                className="mt-6 flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800 transition-colors w-max cursor-pointer"
              >
                Learn More
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive AI Impact Calculator */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xs grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold">
              <Calculator className="w-3.5 h-3.5" />
              PashuMitra ROI Calculator
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Calculate Your AI Benefit</h2>
            <p className="text-slate-600 text-sm">See how much milk and revenue you can save and gain by switching to smart monitoring.</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span className="text-slate-700">Total Animals (Cattle/Buffaloes)</span>
                <span className="text-brand-700">{herdSize} Head</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="100" 
                value={herdSize} 
                onChange={(e) => setHerdSize(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span className="text-slate-700">Average Daily Milk Yield per Animal</span>
                <span className="text-brand-700">{currentYield} Liters</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="35" 
                value={currentYield} 
                onChange={(e) => setCurrentYield(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
            </div>
          </div>
        </div>

        <div className="bg-brand-50 border border-brand-100 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-brand-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Estimated Annual Growth
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-baseline border-b border-brand-100 pb-2">
              <span className="text-slate-600 text-sm">Additional Milk Yield (per yr)</span>
              <span className="text-slate-900 font-bold">+{Math.round(additionalMilk).toLocaleString()} L</span>
            </div>
            <div className="flex justify-between items-baseline border-b border-brand-100 pb-2">
              <span className="text-slate-600 text-sm">Estimated Vet Bill Savings (per yr)</span>
              <span className="text-slate-900 font-bold">₹{healthcareSavings.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <span className="text-slate-700 font-semibold">Net Extra Income (per yr)</span>
              <span className="text-brand-700 text-2xl font-black">₹{(estimatedProfitIncrease + healthcareSavings).toLocaleString()}</span>
            </div>
          </div>

          <p className="text-[11px] text-brand-800/80 leading-snug">
            *Projections based on regional veterinary research models. Actual savings vary based on breed quality, geographic factors, and feed availability.
          </p>
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-slate-900 rounded-3xl text-white p-8 md:p-10 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full filter blur-3xl opacity-10"></div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold">Real Stories from Dairy Farmers</h2>
            <p className="text-slate-400 text-sm mt-1">See how PashuMitra AI is making a tangible difference on local farms.</p>
          </div>
          <button 
            onClick={() => onNavigate('Animal Profile')}
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 cursor-pointer"
          >
            Start Your Herd Profile
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl space-y-4">
            <p className="text-slate-300 text-sm italic">
              "PashuMitra alerted me that Laxmi (our top-yielding cow) had a sudden 1.5°C body temp spike. We isolated her immediately and treated early-stage Mastitis. This saved her lactation cycle and over ₹15,000 in vet fees!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center font-bold text-slate-900">
                RM
              </div>
              <div>
                <h4 className="text-sm font-bold">Rajesh Meena</h4>
                <p className="text-xs text-slate-400">Jaipur District, 14 Cows</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl space-y-4">
            <p className="text-slate-300 text-sm italic">
              "The AI Feed Optimizer suggestions were eye-opening. Using local green fodder, mustard cake, and optimal mineral mixture ratios, our average milk output increased by 2.2 liters per cow in just three weeks."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center font-bold text-slate-900">
                SK
              </div>
              <div>
                <h4 className="text-sm font-bold">Sukhwinder Kaur</h4>
                <p className="text-xs text-slate-400">Ludhiana, 32 Buffaloes & Cows</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
