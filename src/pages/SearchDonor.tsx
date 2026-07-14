import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { compatibilityMatrix } from '../data/mockData';
import { BloodType, UserProfile } from '../types';
import { 
  Search, 
  MapPin, 
  Phone, 
  Droplet, 
  Heart, 
  ShieldCheck, 
  Filter, 
  Users, 
  X, 
  CheckCircle, 
  Mail,
  Info,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SearchDonor: React.FC = () => {
  const { donors } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected filters
  const [selectedType, setSelectedType] = useState<BloodType | 'ALL'>('ALL');
  const [locationQuery, setLocationQuery] = useState('');
  const [showCompatibleOnly, setShowCompatibleOnly] = useState(false);
  const [showAvailableOnly, setShowAvailableOnly] = useState(true);

  // Selected Donor details for communication drawer
  const [selectedDonor, setSelectedDonor] = useState<UserProfile | null>(null);
  const [messageSent, setMessageSent] = useState(false);
  const [messageText, setMessageText] = useState('');

  // Hydrate filters from URL query parameters (e.g., from landing page quick search)
  useEffect(() => {
    const typeParam = searchParams.get('bloodType');
    if (typeParam) {
      setSelectedType(typeParam as BloodType);
      setShowCompatibleOnly(true);
    }
  }, [searchParams]);

  // Compute matched results
  const filteredDonors = donors.filter(donor => {
    // 1. Role filter
    if (donor.role !== 'donor') return false;

    // 2. Availability filter
    if (showAvailableOnly && !donor.isAvailable) return false;

    // 3. Location search
    if (locationQuery && !donor.location.toLowerCase().includes(locationQuery.toLowerCase())) {
      return false;
    }

    // 4. Blood group matching
    if (selectedType !== 'ALL') {
      if (showCompatibleOnly) {
        // If searching who can GIVE TO a needed type, e.g. "We need A+"
        // The compatible donors are the ones in compatibilityMatrix[selectedType].receive
        const compatibleGivers = compatibilityMatrix[selectedType as string]?.receive || [];
        return compatibleGivers.includes(donor.bloodType);
      } else {
        return donor.bloodType === selectedType;
      }
    }

    return true;
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText) return;
    setMessageSent(true);
    setTimeout(() => {
      setSelectedDonor(null);
      setMessageSent(false);
      setMessageText('');
    }, 2500);
  };

  return (
    <div id="search_donors_page" className="min-h-screen bg-gray-50/50 py-10 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Page title header */}
        <div className="space-y-3 mb-10">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-950 leading-none">
            Find Verifiable Donors
          </h1>
          <p className="text-gray-500 text-sm max-w-2xl font-medium">
            Query our real-time index of nearby certified blood donors. Filter by medical group compatibility, area coordinates, and active availability status.
          </p>
        </div>

        {/* Filters and search panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar controls */}
          <div className="lg:col-span-4 bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-6">
            <h3 className="font-extrabold text-gray-950 flex items-center space-x-2 pb-4 border-b border-gray-100 text-lg">
              <Filter className="h-4.5 w-4.5 text-red-600" />
              <span>Query Parameters</span>
            </h3>

            {/* Blood Type Group filter */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Target Blood Group
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType('ALL');
                    setShowCompatibleOnly(false);
                  }}
                  className={`py-2.5 px-1 text-center text-[10px] font-black rounded-xl border transition-all cursor-pointer ${
                    selectedType === 'ALL'
                      ? 'bg-red-600 border-red-600 text-white shadow-sm shadow-red-100'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-red-300'
                  }`}
                >
                  ALL GROUPS
                </button>
                {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as BloodType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`py-2.5 px-1 text-center text-xs font-black rounded-xl border transition-all cursor-pointer ${
                      selectedType === type
                        ? 'bg-red-600 border-red-600 text-white shadow-sm shadow-red-100'
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-red-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Compatibility logic checkbox */}
            {selectedType !== 'ALL' && (
              <div className="flex items-start space-x-2.5 p-3 bg-red-50/40 rounded-2xl border border-red-100/30">
                <input
                  id="compat_chk"
                  type="checkbox"
                  checked={showCompatibleOnly}
                  onChange={(e) => setShowCompatibleOnly(e.target.checked)}
                  className="h-4.5 w-4.5 text-red-600 rounded border-gray-300 mt-0.5 focus:ring-red-500"
                />
                <div className="text-xs text-red-800">
                  <label htmlFor="compat_chk" className="font-bold block select-none cursor-pointer mb-0.5">
                    Search Compatible Groups
                  </label>
                  <span>Include all donor groups who can safely give to <strong>{selectedType}</strong> (e.g. {compatibilityMatrix[selectedType]?.receive.join(', ')}).</span>
                </div>
              </div>
            )}

            {/* Location search parameter */}
            <div className="space-y-1">
              <label htmlFor="search_loc" className="text-xs font-semibold text-gray-500">
                City / Region
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <MapPin className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="search_loc"
                  type="text"
                  placeholder="e.g. San Francisco"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-red-500 transition-all"
                />
              </div>
            </div>

            {/* Filter availability toggle */}
            <div className="flex items-center justify-between py-2 border-t border-gray-50">
              <label htmlFor="search_avail" className="text-xs font-semibold text-gray-600">
                Only show active available donors
              </label>
              <input
                id="search_avail"
                type="checkbox"
                checked={showAvailableOnly}
                onChange={(e) => setShowAvailableOnly(e.target.checked)}
                className="h-4 w-4 text-red-600 rounded focus:ring-red-500 border-gray-300"
              />
            </div>

          </div>

          {/* Results grid */}
          <div className="lg:col-span-8 space-y-4">
            
            <div className="flex items-center justify-between text-xs text-gray-400 font-semibold px-2">
              <span>{filteredDonors.length} matches located</span>
              <span>Sorted by matching compatibility</span>
            </div>

            {filteredDonors.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center space-y-4">
                <Users className="h-12 w-12 text-gray-300 mx-auto" />
                <h4 className="font-bold text-gray-700">No matching donors found</h4>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Try broadening your location search, toggling the compatible groups box, or showing offline donors.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDonors.map((donor) => (
                  <motion.div
                    key={donor.uid}
                    layout
                    whileHover={{ y: -3 }}
                    className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm hover:shadow-xl hover:shadow-gray-100/50 transition-all text-left flex flex-col justify-between"
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-red-100 text-red-600 font-black text-lg shadow-inner">
                            {donor.bloodType}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-gray-950 truncate max-w-[150px]">
                              {donor.name}
                            </h4>
                            <p className="text-[10px] text-gray-400 capitalize font-bold">
                              {donor.role} • {donor.age} Years Old
                            </p>
                          </div>
                        </div>

                        {/* Status Capsule */}
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold ${
                          donor.isAvailable 
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-400'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${donor.isAvailable ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                          <span>{donor.isAvailable ? 'Available' : 'Offline'}</span>
                        </span>
                      </div>

                      {/* Info Parameters */}
                      <div className="space-y-2 pt-1">
                        <div className="text-xs text-gray-500 font-medium flex items-center space-x-1.5">
                          <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="truncate">{donor.location}</span>
                        </div>
                        {donor.lastDonated ? (
                          <div className="text-xs text-gray-500 font-medium flex items-center space-x-1.5">
                            <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                            <span>Last Donated: {new Date(donor.lastDonated).toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-400 font-medium flex items-center space-x-1.5 italic">
                            <Calendar className="h-4 w-4 text-gray-300 shrink-0" />
                            <span>First-time donor candidate</span>
                          </div>
                        )}
                      </div>

                      {/* Badges preview row */}
                      {donor.badges && donor.badges.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-4 pt-4 border-t border-gray-100">
                          {donor.badges.slice(0, 2).map(badge => (
                            <span key={badge} className="inline-flex px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-bold rounded-md">
                              {badge}
                            </span>
                          ))}
                          {donor.donationCount > 0 && (
                            <span className="inline-flex px-2 py-0.5 bg-red-50 text-red-600 text-[9px] font-bold rounded-md">
                              {donor.donationCount} donations
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setSelectedDonor(donor)}
                      className="w-full mt-6 py-3 flex items-center justify-center space-x-1.5 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs uppercase tracking-wider rounded-[14px] transition-all cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Contact Donor Safely</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* DRAWER / MODAL FOR CONTACTING DONOR */}
      <AnimatePresence>
        {selectedDonor && (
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
                onClick={() => setSelectedDonor(null)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-900 bg-gray-100 rounded-full transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center space-x-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 font-extrabold text-lg">
                  {selectedDonor.bloodType}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Secure Dispatch for {selectedDonor.name}</h3>
                  <p className="text-xs text-gray-400">Communication routed securely through BloodLink endpoints.</p>
                </div>
              </div>

              {messageSent ? (
                <div className="text-center py-6 space-y-3">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto animate-bounce" />
                  <h4 className="font-bold text-gray-900">SMS & Dispatch Transmitted!</h4>
                  <p className="text-xs text-gray-400 max-w-xs mx-auto">
                    The compatible donor has been dispatched with an emergency SMS detailing your clinic coordinates.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="space-y-4">
                  <div className="space-y-1 bg-red-50/50 p-3 rounded-2xl text-xs text-red-800">
                    <span className="font-bold block">🔒 Security Guarantee</span>
                    Your direct phone is hidden. We dispatch an instant SMS alert directly to the donor.
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Emergency Dispatch Note</label>
                    <textarea
                      required
                      placeholder="e.g. Critical trauma patient at UCSF room 412. Compatible blood required urgently."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 min-h-[100px]"
                    />
                  </div>

                  {/* Donor Contact info simulation */}
                  <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between text-xs text-gray-600">
                    <span className="flex items-center space-x-1.5">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      <span>Donor Hotline (Verified):</span>
                    </span>
                    <strong className="text-gray-900">{selectedDonor.phone}</strong>
                  </div>

                  <div className="pt-2 flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDonor(null)}
                      className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-200 transition-all cursor-pointer"
                    >
                      Dispatch SMS Request
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
