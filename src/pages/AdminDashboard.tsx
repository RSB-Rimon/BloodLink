import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { compatibilityMatrix } from '../data/mockData';
import { BloodType, RequestStatus, RequestUrgency } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  ShieldAlert, 
  Users, 
  Droplet, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Search, 
  X, 
  ChevronRight, 
  Plus, 
  MapPin, 
  User, 
  Mail, 
  Award,
  RefreshCw,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { 
    bloodStock, 
    bloodRequests, 
    donors, 
    appointments, 
    updateBloodRequestStatus, 
    loadingAction 
  } = useData();

  // Admin section toggles: 'stock' | 'requests' | 'donors'
  const [adminTab, setAdminTab] = useState<'stock' | 'requests' | 'donors'>('stock');

  // Search parameters for requests and users
  const [requestQuery, setRequestQuery] = useState('');
  const [donorQuery, setDonorQuery] = useState('');

  // Selected blood type to adjust stock manually
  const [selectedStockEdit, setSelectedStockEdit] = useState<BloodType | null>(null);
  const [stockDelta, setStockDelta] = useState(10);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-left">
        <div className="bg-white border border-gray-100 p-8 rounded-3xl max-w-md shadow-lg space-y-4 text-center">
          <ShieldAlert className="h-12 w-12 text-red-500 mx-auto animate-bounce" />
          <h3 className="text-xl font-bold text-gray-900">Administrative Credentials Required</h3>
          <p className="text-xs text-gray-500">
            Your current account session does not possess admin level permission tokens. Sign out and click "Demo Admin Mode" on the sign-in page to assess this screen.
          </p>
          <a
            href="#/login"
            className="w-full inline-block py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition-all text-center"
          >
            Go to Sign In
          </a>
        </div>
      </div>
    );
  }

  // Calculate Metrics
  const totalStockUnits = bloodStock.reduce((sum, s) => sum + (s.units || 0), 0);
  const activeEmergenciesCount = bloodRequests.filter(r => r.status === 'pending' && r.urgency === 'emergency').length;
  const totalVerifiedDonors = donors.length;
  const pendingAppointmentsCount = appointments.filter(a => a.status === 'scheduled').length;

  const lowStockTypes = bloodStock.filter(s => s.units < 40);

  // Filter requests
  const filteredRequests = bloodRequests.filter(req => {
    if (!requestQuery) return true;
    return (
      req.patientName.toLowerCase().includes(requestQuery.toLowerCase()) ||
      req.hospital.toLowerCase().includes(requestQuery.toLowerCase()) ||
      req.location.toLowerCase().includes(requestQuery.toLowerCase()) ||
      req.bloodType.toLowerCase().includes(requestQuery.toLowerCase())
    );
  });

  // Filter donors
  const filteredDonors = donors.filter(d => {
    if (!donorQuery) return true;
    return (
      d.name.toLowerCase().includes(donorQuery.toLowerCase()) ||
      d.location.toLowerCase().includes(donorQuery.toLowerCase()) ||
      d.bloodType.toLowerCase().includes(donorQuery.toLowerCase())
    );
  });

  return (
    <div id="admin_dashboard" className="min-h-screen bg-gray-50/30 py-12 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Page Title & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-3 text-left">
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-3 py-1 rounded-md">
              Central Administration Desk
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-950 leading-none">
              System Console
            </h1>
            <p className="text-gray-500 text-sm font-medium">
              Verify compatibility trends, manage emergency matching queues, and track centralized blood reserve assets.
            </p>
          </div>
        </div>

        {/* Top level Metrics Highlights */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Central Reserves', value: `${totalStockUnits} Units`, icon: Droplet, desc: 'Across 8 major groups', color: 'text-red-600 bg-red-50' },
            { label: 'Compatible Donors', value: `${totalVerifiedDonors} Heroes`, icon: Users, desc: 'Verified regional volunteers', color: 'text-blue-600 bg-blue-50' },
            { label: 'Pending Schedules', value: `${pendingAppointmentsCount} Slots`, icon: Clock, desc: 'Scheduled clinic bookings', color: 'text-amber-600 bg-amber-50' },
            { label: 'Critical Emergencies', value: `${activeEmergenciesCount} cases`, icon: Activity, desc: 'Immediate matching needed', color: 'text-red-700 bg-red-50' }
          ].map(m => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="bg-white border border-gray-100 p-6 rounded-[24px] shadow-sm text-left flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">{m.label}</span>
                  <strong className="text-2xl font-black text-gray-950 block mt-1 tracking-tight">{m.value}</strong>
                  <span className="text-[10px] text-gray-400 block mt-1 font-medium">{m.desc}</span>
                </div>
                <div className={`p-3.5 rounded-xl shrink-0 ${m.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Menu Sidebar */}
          <div className="lg:col-span-3 flex flex-col space-y-1.5 bg-white border border-gray-100 p-4 rounded-[24px] shadow-sm text-left">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3.5 mb-2 block">
              Control Center
            </span>
            {[
              { id: 'stock', name: 'Blood Stock Reserves', icon: Droplet },
              { id: 'requests', name: 'Fulfillment matches', icon: Activity },
              { id: 'donors', name: 'Registered Volunteers', icon: Users }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    adminTab === tab.id
                      ? 'bg-red-50 text-red-600 shadow-inner'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.name}</span>
                </button>
              );
            })}

            {lowStockTypes.length > 0 && (
              <div className="mt-4 p-4 bg-red-50 rounded-2xl text-[10px] text-red-800 space-y-1 border border-red-100/30 font-medium">
                <span className="font-bold flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                  <span>Depleted reserves</span>
                </span>
                <span>The following blood categories are critically low: <strong>{lowStockTypes.map(s => s.bloodType).join(', ')}</strong>. Consider triggering emergency matching.</span>
              </div>
            )}
          </div>

          {/* Core Content Column */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* TAB 1: BLOOD STOCK RESERVES */}
            {adminTab === 'stock' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-6">
                  <div>
                    <h3 className="text-xl font-black text-gray-950 tracking-tight">Centralized Blood Bank Stocks</h3>
                    <p className="text-xs text-gray-400 font-medium mt-1">Total units available across all compatible blood types in authorized regional hubs.</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {bloodStock.map((stock) => (
                      <div 
                        key={stock.bloodType}
                        className={`p-5 rounded-2xl border text-center relative flex flex-col justify-between h-40 ${
                          stock.units < 40 
                            ? 'bg-red-50/20 border-red-100/50 animate-pulse' 
                            : 'bg-gray-50/50 border-gray-100'
                        }`}
                      >
                        {/* Trend Indicator */}
                        <span className="absolute top-4 right-4">
                          {stock.trend === 'up' ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : stock.trend === 'down' ? (
                            <TrendingDown className="h-4 w-4 text-red-600 animate-pulse" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 block" />
                          )}
                        </span>

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white font-black text-gray-950 shadow-sm text-sm border border-gray-100 mx-auto">
                          {stock.bloodType}
                        </div>

                        <div>
                          <strong className="text-2xl font-black text-gray-950 block mt-1">{stock.units} Units</strong>
                          <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider block mt-0.5">
                            {stock.units < 40 ? 'Critical Low' : stock.units < 100 ? 'Moderate' : 'Stable Reserve'}
                          </span>
                        </div>

                        {/* progress line */}
                        <div className="w-full bg-gray-200/50 rounded-full h-1 mt-2 overflow-hidden">
                          <div 
                            className={`h-1 rounded-full ${stock.units < 40 ? 'bg-red-600' : 'bg-red-600'}`}
                            style={{ width: `${Math.min(100, (stock.units / 200) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 flex items-start gap-3 text-xs text-gray-500 font-medium">
                    <HelpCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-gray-950 block font-bold mb-0.5">Note on automatic stocks update</strong>
                      <span>When donors log completed appointments, units are automatically transferred to this stock reserve. Conversely, when recipient requests are marked as fulfilled, corresponding reserves are dispatched.</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: FULFILLMENT MATCHES (REQUESTS) */}
            {adminTab === 'requests' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                      <h3 className="text-xl font-black text-gray-950 tracking-tight">Active Matching Logs</h3>
                      <p className="text-xs text-gray-400 font-medium mt-1">Review, approve, or cancel matching directives on the emergency network.</p>
                    </div>

                    {/* search block */}
                    <div className="relative max-w-xs w-full">
                      <input
                        type="text"
                        placeholder="Filter patient/facility..."
                        value={requestQuery}
                        onChange={(e) => setRequestQuery(e.target.value)}
                        className="w-full border border-gray-200 pl-3.5 pr-8 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  {filteredRequests.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Activity className="h-10 w-10 text-gray-300 mx-auto" />
                      <div className="text-sm font-bold text-gray-600">No matching logs compiled</div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredRequests.map(req => (
                        <div key={req.id} className="p-5 border border-gray-100 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                          <div className="space-y-1.5 flex-1 text-left">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                req.urgency === 'emergency' ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse' : 'bg-gray-50 text-gray-500'
                              }`}>
                                {req.urgency}
                              </span>
                              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                req.status === 'fulfilled' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                                {req.status}
                              </span>
                            </div>

                            <h4 className="font-extrabold text-sm text-gray-950">
                              Patient: {req.patientName} • Required Group: <strong className="text-red-600">{req.bloodType}</strong>
                            </h4>
                            <p className="text-xs text-gray-400 font-medium">
                              Facility: {req.hospital} • Needed: {req.unitsNeeded} units (Received: {req.unitsReceived})
                            </p>
                          </div>

                          {req.status === 'pending' && (
                            <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                              <button
                                onClick={() => updateBloodRequestStatus(req.id, 'cancelled')}
                                className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 text-gray-500 font-bold text-xs rounded-xl transition-all cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => updateBloodRequestStatus(req.id, 'fulfilled')}
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer"
                              >
                                Mark Fulfilled
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 3: REGISTERED VOLUNTEERS */}
            {adminTab === 'donors' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                      <h3 className="text-xl font-black text-gray-950 tracking-tight">Registered Volunteer Index</h3>
                      <p className="text-xs text-gray-400 font-medium mt-1">View and audit verified blood donors in the system.</p>
                    </div>

                    <div className="relative max-w-xs w-full">
                      <input
                        type="text"
                        placeholder="Search name/group..."
                        value={donorQuery}
                        onChange={(e) => setDonorQuery(e.target.value)}
                        className="w-full border border-gray-200 pl-3.5 pr-8 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  {filteredDonors.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Users className="h-10 w-10 text-gray-300 mx-auto" />
                      <div className="text-sm font-bold text-gray-600">No volunteers located</div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredDonors.map(donor => (
                        <div key={donor.uid} className="p-4 border border-gray-100 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-left">
                          <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 font-black text-sm">
                              {donor.bloodType}
                            </div>
                            <div>
                              <h4 className="font-extrabold text-sm text-gray-950">{donor.name}</h4>
                              <p className="text-xs text-gray-400 font-medium mt-0.5">
                                Contact: {donor.phone} • Area: {donor.location}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center text-xs">
                            <div className="text-right">
                              <span className="block font-bold text-gray-950">{donor.donationCount || 0} Donations logged</span>
                              <span className="text-[10px] text-gray-400 font-medium">Status: {donor.isAvailable ? 'Available' : 'Unavailable'}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
