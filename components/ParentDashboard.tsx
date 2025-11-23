import React, { useState } from 'react';
import { 
  MapPin, Smartphone, Shield, Bell, 
  LogOut, Activity, Lock, Unlock, 
  FileText, Sparkles 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { AppUsage, SafetyAlert, GeoLocation } from '../types';
import { generateDailyReport } from '../services/geminiService';

interface ParentDashboardProps {
  apps: AppUsage[];
  location: GeoLocation;
  alerts: SafetyAlert[];
  onToggleBlock: (id: string) => void;
  onLogout: () => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ 
  apps, location, alerts, onToggleBlock, onLogout 
}) => {
  const [report, setReport] = useState<string | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'apps' | 'map'>('overview');

  const handleGenerateReport = async () => {
    setLoadingReport(true);
    const result = await generateDailyReport(apps, alerts);
    setReport(result);
    setLoadingReport(false);
  };

  const criticalAlerts = alerts.filter(a => a.severity === 'high' && !a.read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 bg-parent-dark text-white p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-500 p-2 rounded-lg">
            <Shield size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">KidsGuard</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <NavButton 
            active={activeTab === 'overview'} 
            icon={<Activity size={20} />} 
            label="Overview" 
            onClick={() => setActiveTab('overview')} 
          />
          <NavButton 
            active={activeTab === 'map'} 
            icon={<MapPin size={20} />} 
            label="Location" 
            onClick={() => setActiveTab('map')} 
          />
          <NavButton 
            active={activeTab === 'apps'} 
            icon={<Smartphone size={20} />} 
            label="App Limits" 
            onClick={() => setActiveTab('apps')} 
          />
        </nav>

        <div className="pt-6 border-t border-slate-700">
           <button 
             onClick={onLogout}
             className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full px-4 py-2"
           >
             <LogOut size={20} />
             <span>Exit Mode</span>
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto h-screen">
        {/* Top Header */}
        <header className="bg-white px-8 py-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-slate-800">
            {activeTab === 'overview' ? 'Dashboard' : activeTab === 'map' ? 'Real-time Tracking' : 'App Controls'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell className="text-slate-500 cursor-pointer hover:text-slate-700" />
              {criticalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {criticalAlerts}
                </span>
              )}
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              P
            </div>
          </div>
        </header>

        <main className="p-8">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                  title="Screen Time" 
                  value={`${Math.floor(apps.reduce((acc, curr) => acc + curr.usedMinutes, 0) / 60)}h ${apps.reduce((acc, curr) => acc + curr.usedMinutes, 0) % 60}m`} 
                  sub="Today"
                  color="bg-blue-500"
                />
                <StatCard 
                  title="Safety Score" 
                  value="94/100" 
                  sub="Excellent"
                  color="bg-emerald-500"
                />
                <StatCard 
                  title="Last Location" 
                  value="Near School" 
                  sub="Updated 2m ago"
                  color="bg-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="font-bold text-lg mb-4 text-slate-700">App Usage Activity</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={apps}>
                        <XAxis dataKey="name" tick={{fontSize: 12}} />
                        <YAxis tick={{fontSize: 12}} />
                        <Tooltip 
                          contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                        />
                        <Bar dataKey="usedMinutes" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                           {apps.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.usedMinutes > entry.dailyLimitMinutes ? '#ef4444' : '#3b82f6'} />
                            ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Report Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                  <div className="flex items-center gap-2 mb-4 text-purple-600">
                    <Sparkles size={20} />
                    <h3 className="font-bold text-lg">AI Daily Insight</h3>
                  </div>
                  
                  <div className="flex-1 bg-purple-50 rounded-lg p-4 text-sm text-slate-700 overflow-y-auto max-h-60 mb-4">
                     {loadingReport ? (
                       <div className="flex items-center justify-center h-full gap-2 text-purple-400">
                         <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                         Analyzing behavior...
                       </div>
                     ) : report ? (
                       <div className="whitespace-pre-wrap font-medium">{report}</div>
                     ) : (
                       <p className="text-slate-500 text-center mt-10">Generate a report to see AI insights about today's activity.</p>
                     )}
                  </div>
                  
                  <button 
                    onClick={handleGenerateReport}
                    disabled={loadingReport}
                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <FileText size={18} />
                    Generate Report
                  </button>
                </div>
              </div>

              {/* Recent Alerts */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-lg mb-4 text-slate-700">Recent Alerts</h3>
                <div className="space-y-3">
                  {alerts.map(alert => (
                    <div key={alert.id} className="flex items-start gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className={`mt-1 w-2 h-2 rounded-full ${alert.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                      <div>
                        <p className="font-medium text-slate-800">{alert.message}</p>
                        <p className="text-xs text-slate-500 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MAP TAB */}
          {activeTab === 'map' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-[600px] relative overflow-hidden flex flex-col">
              <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur p-3 rounded-lg shadow-md">
                 <div className="flex items-center gap-2">
                   <MapPin className="text-red-500" size={20} />
                   <div>
                     <p className="font-bold text-sm text-slate-800">Child's Location</p>
                     <p className="text-xs text-slate-500">{location.address}</p>
                   </div>
                 </div>
              </div>
              
              {/* Simulated Map */}
              <div className="flex-1 bg-[#e5e7eb] relative">
                 {/* Decorative Map Grid */}
                 <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                   <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                     <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="2"/>
                   </pattern>
                   <rect width="100%" height="100%" fill="#f3f4f6" />
                   <rect width="100%" height="100%" fill="url(#grid)" />
                   
                   {/* Roads */}
                   <path d="M 0 300 Q 400 250 800 300 T 1600 300" stroke="#cbd5e1" strokeWidth="20" fill="none" />
                   <path d="M 400 0 L 400 800" stroke="#cbd5e1" strokeWidth="20" fill="none" />
                   
                   {/* Parks */}
                   <rect x="100" y="50" width="200" height="150" fill="#d1fae5" rx="20" />
                   <rect x="600" y="400" width="300" height="200" fill="#d1fae5" rx="20" />
                   
                   {/* Location Marker */}
                   <g transform="translate(420, 280)">
                     <circle cx="0" cy="0" r="40" fill="#3b82f6" fillOpacity="0.2">
                       <animate attributeName="r" values="20;50" dur="2s" repeatCount="indefinite" />
                       <animate attributeName="fillOpacity" values="0.4;0" dur="2s" repeatCount="indefinite" />
                     </circle>
                     <circle cx="0" cy="0" r="10" fill="white" stroke="#3b82f6" strokeWidth="4" />
                     <image href="https://picsum.photos/id/64/30/30" x="-15" y="-35" width="30" height="30" className="rounded-full" clipPath="inset(0% round 15px)" />
                   </g>
                 </svg>
              </div>
            </div>
          )}

          {/* APPS TAB */}
          {activeTab === 'apps' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
               <table className="w-full text-left">
                 <thead className="bg-slate-50 border-b border-slate-100">
                   <tr>
                     <th className="p-4 font-semibold text-slate-600">App Name</th>
                     <th className="p-4 font-semibold text-slate-600">Category</th>
                     <th className="p-4 font-semibold text-slate-600">Usage</th>
                     <th className="p-4 font-semibold text-slate-600">Status</th>
                     <th className="p-4 font-semibold text-slate-600 text-right">Action</th>
                   </tr>
                 </thead>
                 <tbody>
                   {apps.map(app => (
                     <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                       <td className="p-4">
                         <div className="flex items-center gap-3">
                           <img src={app.icon} alt={app.name} className="w-8 h-8 rounded-lg" />
                           <span className="font-medium">{app.name}</span>
                         </div>
                       </td>
                       <td className="p-4">
                         <span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600 font-medium uppercase tracking-wide">
                           {app.category}
                         </span>
                       </td>
                       <td className="p-4">
                         <div className="flex flex-col gap-1 w-32">
                           <div className="flex justify-between text-xs text-slate-500">
                             <span>{app.usedMinutes}m</span>
                             <span>{app.dailyLimitMinutes}m limit</span>
                           </div>
                           <div className="w-full bg-slate-100 rounded-full h-1.5">
                             <div 
                               className={`h-1.5 rounded-full ${app.usedMinutes > app.dailyLimitMinutes ? 'bg-red-500' : 'bg-blue-500'}`}
                               style={{ width: `${Math.min(100, (app.usedMinutes / app.dailyLimitMinutes) * 100)}%` }}
                             />
                           </div>
                         </div>
                       </td>
                       <td className="p-4">
                         <span className={`text-sm font-medium ${app.isBlocked ? 'text-red-500' : 'text-emerald-500'}`}>
                           {app.isBlocked ? 'Blocked' : 'Allowed'}
                         </span>
                       </td>
                       <td className="p-4 text-right">
                         <button 
                           onClick={() => onToggleBlock(app.id)}
                           className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ml-auto ${
                             app.isBlocked 
                               ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                               : 'bg-red-50 text-red-600 hover:bg-red-100'
                           }`}
                         >
                           {app.isBlocked ? <><Unlock size={14}/> Unblock</> : <><Lock size={14}/> Block</>}
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

// Helper Components
const NavButton: React.FC<{active: boolean; icon: React.ReactNode; label: string; onClick: () => void}> = ({
  active, icon, label, onClick
}) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard: React.FC<{title: string; value: string; sub: string; color: string}> = ({title, value, sub, color}) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
    <p className="text-slate-500 text-sm font-medium mb-2">{title}</p>
    <div className="flex items-end justify-between">
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      <div className={`w-2 h-8 rounded ${color}`} />
    </div>
    <p className="text-xs text-slate-400 mt-2">{sub}</p>
  </div>
);

export default ParentDashboard;