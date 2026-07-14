import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { BloodRequest, BloodType, RequestUrgency } from '../types';
import { 
  Activity, 
  MapPin, 
  Phone, 
  Droplet, 
  Heart, 
  TrendingUp, 
  Clock, 
  Search, 
  X, 
  CheckCircle,
  AlertCircle,
  Share2,
  Share,
  MessageCircle,
  Map,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const EmergencyFeed: React.FC = () => {
  const { bloodRequests, donateToRequest, loadingAction } = useData();
  const { user, loginDemo } = useAuth();

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<BloodType | 'ALL'>('ALL');
  const [selectedUrgency, setSelectedUrgency] = useState<RequestUrgency | 'ALL'>('ALL');

  // Donation intent modal
  const [selectedReq, setSelectedReq] = useState<BloodRequest | null>(null);
  const [contribUnits, setContribUnits] = useState(1);
  const [successContrib, setSuccessContrib] = useState(false);
  
  // Share notification
  const [sharedId, setSharedId] = useState<string | null>(null);

  // Compute filtered feed (showing pending requests first, or sorting by creation date)
  const filteredFeed = bloodRequests.filter(req => {
    // Hide cancelled requests
    if (req.status === 'cancelled') return false;

    // Search query
    if (searchQuery && 
        !req.hospital.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !req.patientName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !req.location.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    // Blood type filter
    if (selectedType !== 'ALL' && req.bloodType !== selectedType) return false;

    // Urgency filter
    if (selectedUrgency !== 'ALL' && req.urgency !== selectedUrgency) return false;

    return true;
  });

  const handleShare = (reqId: string) => {
    setSharedId(reqId);
    setTimeout(() => setSharedId(null), 2000);
  };

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq || !user) return;

    try {
      await donateToRequest(selectedReq.id, user.uid, contribUnits);
      setSuccessContrib(true);
      setTimeout(() => {
        setSelectedReq(null);
        setSuccessContrib(false);
        setContribUnits(1);
      }, 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerQuickDemoLoginAndContribute = () => {
    loginDemo('donor');
  };

  return (
    <div id="emergency_feed_page" className="min-h-screen bg-gray-50/30 py-12 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-3 text-left">
            <span className="text-[10px] font-black text-red-600 uppercase tracking-widest bg-red-50 px-3.5 py-1.5 rounded-lg">
              Emergency Match Ticker
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-950 leading-none">
              Emergency Feed
            </h1>
            <p className="text-gray-500 text-sm max-w-lg font-medium">
              Synchronized real-time blood requirements at certified medical hubs. Match directly with active cases.
            </p>
          </div>

          <a
            href="#/request-blood"
            className="inline-flex items-center space-x-1.5 py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-red-200 transition-all self-start md:self-end"
          >
            <Plus className="h-4 w-4" />
            <span>Create Request</span>
          </a>
        </div>

        {/* Filters and List panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Filters Column */}
          <div className="lg:col-span-3 bg-white border border-gray-100 p-6 rounded-[24px] shadow-sm space-y-5">
            <h3 className="font-black text-gray-950 flex items-center space-x-1.5 pb-2 border-b border-gray-100 text-[10px] uppercase tracking-widest">
              <Search className="h-4 w-4 text-gray-400" />
              <span>Filters</span>
            </h3>

            {/* Keyword Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search facility / case..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-gray-200 pl-3.5 pr-8 py-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-red-500 transition-all"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-3.5 text-gray-400 hover:text-gray-900 cursor-pointer">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Blood Type Group Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Blood Type Needed</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="w-full py-3 px-3 border border-gray-200 rounded-xl text-xs font-black uppercase tracking-wider focus:outline-none focus:border-red-500 bg-white"
              >
                <option value="ALL">All Blood Types</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Urgency Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Urgency Level</label>
              <select
                value={selectedUrgency}
                onChange={(e) => setSelectedUrgency(e.target.value as any)}
                className="w-full py-3 px-3 border border-gray-200 rounded-xl text-xs font-black uppercase tracking-wider focus:outline-none focus:border-red-500 bg-white"
              >
                <option value="ALL">All Urgencies</option>
                <option value="emergency">Emergency (Pulses)</option>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
            </div>

            <div className="p-4 bg-red-50/40 rounded-2xl text-[10px] text-red-800 space-y-1 leading-normal border border-red-100/30 font-semibold">
              <span className="font-black uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="h-3 w-3 shrink-0" />
                <span>Compatible Matching</span>
              </span>
              <span>Clicking 'Contribute Blood' locks compatible units from your registered donor profile and broadcasts alerts.</span>
            </div>

          </div>

          {/* Feed Column */}
          <div className="lg:col-span-9 space-y-4">
            
            {filteredFeed.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-[28px] p-12 text-center space-y-4 shadow-sm">
                <Activity className="h-12 w-12 text-gray-300 mx-auto" />
                <h4 className="font-black uppercase tracking-wider text-xs text-gray-700">No active requirements matching filters</h4>
                <p className="text-xs text-gray-400 max-w-sm mx-auto font-medium">
                  Broaden your parameters or look out for new alerts as clinics post live requirements.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFeed.map((req) => (
                  <div 
                    key={req.id}
                    className={`bg-white border p-6 sm:p-8 rounded-[28px] shadow-sm hover:shadow-xl hover:shadow-gray-100/50 transition-all text-left flex flex-col md:flex-row justify-between gap-6 relative overflow-hidden ${
                      req.status === 'fulfilled' ? 'border-green-100' : 'border-gray-100'
                    }`}
                  >
                    {/* Urgency accent border */}
                    <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                      req.status === 'fulfilled' 
                        ? 'bg-green-500' 
                        : req.urgency === 'emergency' 
                        ? 'bg-red-500 animate-pulse' 
                        : req.urgency === 'urgent' 
                        ? 'bg-amber-500' 
                        : 'bg-blue-500'
                    }`} />

                    <div className="space-y-4 flex-1">
                      
                      {/* Urgency and Location row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                          req.status === 'fulfilled'
                            ? 'bg-green-50 text-green-700 border border-green-100'
                            : req.urgency === 'emergency'
                            ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse'
                            : req.urgency === 'urgent'
                            ? 'bg-amber-50 text-amber-700 border border-amber-100'
                            : 'bg-blue-50 text-blue-600 border border-blue-100'
                        }`}>
                          {req.status === 'fulfilled' ? 'Fulfilled Match' : req.urgency}
                        </span>

                        <span className="text-[10px] text-gray-400 flex items-center space-x-1 font-bold uppercase tracking-wider">
                          <Clock className="h-3 w-3" />
                          <span>Posted {new Date(req.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </span>
                      </div>

                      {/* Info header */}
                      <div className="flex items-start space-x-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600 font-black text-xl shadow-inner shrink-0">
                          {req.bloodType}
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-gray-950 tracking-tight leading-none">
                            Patient Case: {req.patientName}
                          </h3>
                          <p className="text-xs font-bold text-gray-400 mt-2 flex items-center space-x-1">
                            <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <span>{req.hospital} • {req.location}</span>
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-gray-500 font-semibold leading-relaxed max-w-2xl">
                        {req.notes}
                      </p>

                      {/* Progress statement */}
                      <div className="space-y-2 max-w-sm">
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                          <span>Fulfillment Scale ({req.unitsReceived}/{req.unitsNeeded} units)</span>
                          <span className={`${req.status === 'fulfilled' ? 'text-green-600' : 'text-red-600'} font-black`}>
                            {Math.round((req.unitsReceived / req.unitsNeeded) * 100)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full transition-all ${req.status === 'fulfilled' ? 'bg-green-500' : 'bg-red-600'}`} 
                            style={{ width: `${Math.min(100, (req.unitsReceived / req.unitsNeeded) * 100)}%` }}
                          />
                        </div>
                      </div>

                    </div>

                    {/* Actions Panel */}
                    <div className="flex flex-row md:flex-col items-center md:items-stretch justify-end gap-3 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 md:w-44">
                      
                      {/* Coordinator Phone Info */}
                      <div className="hidden sm:flex items-center space-x-1 text-xs text-gray-500 p-2.5 bg-gray-50 border border-gray-100 rounded-xl justify-center">
                        <Phone className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                        <span className="font-black uppercase tracking-wider text-[9px] text-gray-700">{req.contactPhone}</span>
                      </div>

                      <button
                        onClick={() => handleShare(req.id)}
                        className="flex-1 md:flex-none py-3 px-3 border border-gray-200 hover:bg-gray-50 rounded-xl text-[10px] font-black uppercase tracking-wider text-gray-600 transition-all flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        {sharedId === req.id ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            <span>COPIED LINK!</span>
                          </>
                        ) : (
                          <>
                            <Share className="h-3.5 w-3.5" />
                            <span>SHARE CASE</span>
                          </>
                        )}
                      </button>

                      {req.status === 'pending' && (
                        <button
                          onClick={() => setSelectedReq(req)}
                          className="flex-1 md:flex-none py-3.5 px-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-red-200 transition-all flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <Heart className="h-3.5 w-3.5" />
                          <span>Contribute</span>
                        </button>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* CONTRIBUTION POPUP DRAWER */}
      <AnimatePresence>
        {selectedReq && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border border-gray-100 w-full max-w-md p-6 sm:p-8 rounded-3xl shadow-2xl relative text-left"
            >
              <button
                onClick={() => setSelectedReq(null)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-900 bg-gray-100 rounded-full transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center space-x-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 font-extrabold text-lg">
                  {selectedReq.bloodType}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Direct Emergency Donation</h3>
                  <p className="text-xs text-gray-400">Schedule units matching clinical target: {selectedReq.patientName}</p>
                </div>
              </div>

              {successContrib ? (
                <div className="text-center py-6 space-y-3 animate-pulse">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                  <h4 className="font-bold text-gray-900">Emergency Match Registered!</h4>
                  <p className="text-xs text-gray-400 max-w-xs mx-auto">
                    Your contribution of {contribUnits} units has been compiled. The request progress metric has been updated. Thanks for your action!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* User NOT logged in state */}
                  {!user ? (
                    <div className="space-y-4 py-2">
                      <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 text-xs text-amber-800 space-y-1">
                        <span className="font-bold block">🔒 Registered Donors Only</span>
                        <span>Registering logs your blood type parameters and tracks badge levels safely. Use One-Click Demo Donor Mode to skip signup for testing.</span>
                      </div>
                      <button
                        type="button"
                        onClick={triggerQuickDemoLoginAndContribute}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        Enter as Demo Donor & Contribute
                      </button>
                    </div>
                  ) : (
                    /* User IS logged in state */
                    <form onSubmit={handleContributionSubmit} className="space-y-4">
                      
                      {user.bloodType !== selectedReq.bloodType && user.bloodType !== 'O-' && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800 space-y-1">
                          <strong className="block">⚠️ Blood Group Mismatch</strong>
                          Your profile blood type is <strong>{user.bloodType}</strong>, but patient requires <strong>{selectedReq.bloodType}</strong>. Verify compatibility matrix before log entry.
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Units you will donate</label>
                        <select
                          value={contribUnits}
                          onChange={(e) => setContribUnits(Number(e.target.value))}
                          className="w-full py-2.5 px-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 bg-white"
                        >
                          {[1, 2, 3, 4].map(u => (
                            <option key={u} value={u}>{u} Unit ({u * 450}ml whole equivalent)</option>
                          ))}
                        </select>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-500">
                        <strong className="block text-gray-700">Matched Facility Coordinates:</strong>
                        <span className="block mt-0.5">{selectedReq.hospital} • Phone: {selectedReq.contactPhone}</span>
                      </div>

                      <div className="pt-2 flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReq(null)}
                          className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loadingAction}
                          className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-200 transition-all cursor-pointer"
                        >
                          {loadingAction ? 'Recording...' : 'Record Donation Complete'}
                        </button>
                      </div>
                    </form>
                  )}

                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
