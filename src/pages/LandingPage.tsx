import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { compatibilityMatrix } from '../data/mockData';
import { BloodType } from '../types';
import { 
  Droplet, 
  Search, 
  PlusCircle, 
  Users, 
  Activity, 
  Heart, 
  ShieldCheck, 
  ChevronRight, 
  Clock, 
  ArrowRight,
  TrendingUp,
  MapPin,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export const LandingPage: React.FC = () => {
  const { bloodRequests, donors, bloodStock } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<BloodType>('O-');

  // Calculate statistics
  const activeEmergencyRequests = bloodRequests.filter(r => r.status === 'pending' && r.urgency === 'emergency').length;
  const totalDonorsCount = donors.length;
  const totalLivesSaved = donors.reduce((sum, d) => sum + (d.donationCount || 0), 0) * 3; // 1 donation can save up to 3 lives!
  const totalRequestsFulfilled = bloodRequests.filter(r => r.status === 'fulfilled').length;

  // Active urgents list
  const recentUrgentRequests = bloodRequests
    .filter(r => r.status === 'pending')
    .slice(0, 3);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search-donors?bloodType=${encodeURIComponent(selectedType)}`);
  };

  return (
    <div id="landing_page_container" className="bg-white text-gray-900 overflow-hidden">
      
      {/* 1. Hero Section */}
      <section id="hero_section" className="relative pt-10 pb-20 md:pt-20 md:pb-28">
        {/* Ambient grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f3f4f6_1px,transparent_1px),linear-gradient(to_bottom,#f3f4f6_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Glowing red orbs in background */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-100/40 rounded-full blur-3xl -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-8 text-left">
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold"
              >
                <Activity className="h-4.5 w-4.5 animate-pulse" />
                <span>ACTIVE EMERGENCY NETWORK LIVE</span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="font-sans text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-gray-950 leading-[0.95]"
              >
                Bridging the <br className="hidden sm:block" /> Gap in <span className="text-red-600 block sm:inline">Critical Blood</span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg text-gray-500 max-w-xl font-medium leading-relaxed"
              >
                BloodLink is a real-time coordination platform connecting regional donors with emergency medical facilities instantly.
              </motion.p>

              {/* Action Buttons */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2"
              >
                {user ? (
                  <Link
                    to="/dashboard"
                    className="flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-medium py-3.5 px-6 rounded-2xl shadow-lg shadow-red-200 transition-all text-center"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-medium py-3.5 px-6 rounded-2xl shadow-lg shadow-red-200 transition-all text-center"
                    >
                      <span>Become a Donor</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/request-blood"
                      className="flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-medium py-3.5 px-6 rounded-2xl transition-all text-center"
                    >
                      <PlusCircle className="h-4 w-4 text-red-500" />
                      <span>Request Blood</span>
                    </Link>
                  </>
                )}
              </motion.div>

              {/* Trust badges */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center gap-y-3 gap-x-6 pt-4 text-xs text-gray-400 border-t border-gray-100"
              >
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="h-4 w-4 text-red-500" />
                  <span>HIPAA Secure Records</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span>Certified Blood Hubs</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Users className="h-4 w-4 text-red-500" />
                  <span>{totalDonorsCount}+ Registered Donors</span>
                </div>
              </motion.div>
            </div>

            {/* Right Visual / Widget Column */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 flex flex-col justify-center"
            >
              <div className="relative p-6 sm:p-8 rounded-3xl bg-white border border-gray-100 shadow-2xl shadow-gray-200/50">
                {/* Floating design element */}
                <div className="absolute -top-4 -right-4 w-12 h-12 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-center text-red-500 shadow-md">
                  <Droplet className="h-6 w-6 fill-current animate-bounce" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-6 text-left flex items-center space-x-2">
                  <Search className="h-5 w-5 text-red-500" />
                  <span>Instant Donor Search</span>
                </h3>
                
                <form onSubmit={handleQuickSearch} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Needed Blood Type
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as BloodType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setSelectedType(type)}
                          className={`py-2 px-1 text-center font-bold text-sm rounded-xl border transition-all ${
                            selectedType === type
                              ? 'bg-red-600 border-red-600 text-white shadow-sm shadow-red-100'
                              : 'border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50/30'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-red-50/50 rounded-2xl text-xs text-red-800 space-y-1">
                    <div className="font-semibold flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3 text-red-500 shrink-0" />
                      <span>Demand Forecast</span>
                    </div>
                    {selectedType === 'O-' ? (
                      <p>O- is universally compatible. Demand is extremely high. Multiple local clinics need O- stock.</p>
                    ) : (
                      <p>Selected blood type compatibility is active. Search will query nearby certified donors instantly.</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center space-x-2 bg-gray-900 hover:bg-gray-800 text-white font-medium py-3 rounded-2xl transition-all cursor-pointer"
                  >
                    <span>Search Compatible Donors</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Stat Highlights Section */}
      <section id="stats_section" className="py-16 bg-gray-50/50 border-y border-gray-100 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Lives Impacted', value: `${totalLivesSaved}`, icon: Heart, desc: 'Assuming 3 saved per donation' },
              { label: 'Registered Donors', value: `${totalDonorsCount}`, icon: Users, desc: 'Verified local heroes' },
              { label: 'Emergency Requests', value: `${activeEmergencyRequests}`, icon: ShieldCheck, desc: 'Requiring immediate action' },
              { label: 'Fulfilled Requests', value: `${totalRequestsFulfilled}`, icon: CheckCircle, desc: 'Successfully matched' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-white border border-gray-100/80 p-8 rounded-[24px] text-left shadow-sm hover:shadow-xl hover:shadow-gray-100/40 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{stat.label}</span>
                  <stat.icon className="h-5 w-5 text-red-600" />
                </div>
                <div className="text-4xl sm:text-5xl font-black text-gray-950 tracking-tight mb-2">
                  {stat.value}
                </div>
                <p className="text-xs text-gray-400 font-medium leading-relaxed">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Live Urgent Feed Highlights */}
      <section id="recent_requests_section" className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 text-left">
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-gray-950 tracking-tight">
              Emergency Monitor
            </h2>
            <p className="text-gray-500 max-w-lg font-medium text-sm">
              Live broadcast of active requirements. Direct communication channels open to registered donors.
            </p>
          </div>
          <Link
            to="/emergency-feed"
            className="inline-flex items-center space-x-1 text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700 pt-3 md:pt-0"
          >
            <span>VIEW FULL LIVE FEED</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentUrgentRequests.map((req) => (
            <motion.div
              key={req.id}
              whileHover={{ y: -5 }}
              className="bg-white border border-gray-100 rounded-[28px] p-6 text-left shadow-sm hover:shadow-2xl hover:shadow-gray-100/60 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Urgency Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    req.urgency === 'emergency' 
                      ? 'bg-red-50 text-red-600 border border-red-100'
                      : req.urgency === 'urgent'
                        ? 'bg-amber-50 text-amber-700 border border-amber-100'
                        : 'bg-blue-50 text-blue-600 border border-blue-100'
                  }`}>
                    <Activity className="h-3 w-3 animate-pulse" />
                    <span>{req.urgency}</span>
                  </span>
                  
                  <span className="text-xs text-gray-400 font-medium flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>Just now</span>
                  </span>
                </div>

                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-red-100 font-black text-red-600 text-lg shadow-inner">
                    {req.bloodType}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-950 text-base truncate max-w-[180px]">
                      Patient: {req.patientName}
                    </h4>
                    <p className="text-xs text-gray-400 font-medium flex items-center space-x-0.5">
                      <MapPin className="h-3 w-3 inline shrink-0" />
                      <span>{req.hospital}</span>
                    </p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 font-medium line-clamp-2 min-h-[40px] mb-4">
                  {req.notes}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
                  <span>Units required:</span>
                  <span className="font-black text-gray-950">{req.unitsNeeded} units</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div 
                    className="bg-red-600 h-1.5 rounded-full" 
                    style={{ width: `${(req.unitsReceived / req.unitsNeeded) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
                  <span>Fulfillment:</span>
                  <span className="font-black text-red-600">{Math.round((req.unitsReceived / req.unitsNeeded) * 100)}%</span>
                </div>

                <Link
                  to="/emergency-feed"
                  className="w-full mt-2 flex items-center justify-center space-x-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2.5 rounded-[14px] text-xs transition-all"
                >
                  <span>CONTRIBUTE BLOOD</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Interactive Compatibility Guide */}
      <section id="matrix" className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-black text-gray-950 tracking-tight">
              Compatibility Matrix
            </h2>
            <p className="text-gray-500 text-sm font-medium">
              Understanding compatibility is vital in critical moments. Click a blood type tab below to inspect who they can receive from and give to.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Type selector list */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-2 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block text-left">
                Select Blood Group
              </span>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {Object.keys(compatibilityMatrix).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type as BloodType)}
                    className={`py-3 text-center font-bold rounded-xl border transition-all ${
                      selectedType === type
                        ? 'bg-red-600 border-red-600 text-white shadow-md shadow-red-200'
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix detail viewer */}
            <div className="lg:col-span-8 bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-red-100 text-red-600 font-extrabold text-2xl shadow-inner">
                    {selectedType}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">
                      Donor Group {selectedType} Profile
                    </h4>
                    <p className="text-xs text-gray-400">
                      {selectedType === 'O-' && 'Universal Donor • Can give to all groups.'}
                      {selectedType === 'AB+' && 'Universal Recipient • Can receive from all groups.'}
                      {selectedType !== 'O-' && selectedType !== 'AB+' && 'Specific compatible group matches.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Give to */}
                  <div className="bg-red-50/20 border border-red-100/50 p-5 rounded-2xl">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wider block mb-3">
                      Can Give To Group
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {compatibilityMatrix[selectedType].give.map(g => (
                        <span key={g} className="px-3 py-1.5 font-bold text-sm bg-white border border-gray-200 text-gray-900 rounded-xl">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Receive from */}
                  <div className="bg-blue-50/10 border border-blue-100/30 p-5 rounded-2xl">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3">
                      Can Receive From Group
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {compatibilityMatrix[selectedType].receive.map(r => (
                        <span key={r} className="px-3 py-1.5 font-bold text-sm bg-white border border-gray-200 text-gray-900 rounded-xl">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center space-x-1">
                  <HelpCircle className="h-4 w-4 text-gray-400" />
                  <span>Check eligibility criteria before scheduling a donation.</span>
                </span>
                <Link to="/about" className="text-red-600 font-semibold hover:underline">
                  Donor Guidelines
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Modern How It Works Callouts */}
      <section id="how_it_works" className="py-24 bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-20">
          <h2 className="text-4xl font-black text-gray-950 tracking-tight">
            How BloodLink Functions
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            Three simple, secure phases that coordinate lives and solve clinical deficits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              step: '01',
              title: 'Secure Registration',
              body: 'Register as a donor or healthcare representative. Fill out verified contact parameters, locations, and optional questionnaire credentials.',
            },
            {
              step: '02',
              title: 'Targeted Notifications',
              body: 'When matching urgent requirements occur, nearby compatible donors receive targeted notifications. Privacy safeguards protect contact numbers.',
            },
            {
              step: '03',
              title: 'Streamlined Logistics',
              body: 'Donations are arranged at certified local clinical collection facilities. Complete milestones and build your verifiable Lifesaver badge level.',
            },
          ].map((item, index) => (
            <div key={item.step} className="text-left space-y-4 p-6 border-l-4 border-gray-100 hover:border-red-600 transition-colors">
              <div className="font-mono text-5xl font-black text-red-600/20">
                {item.step}
              </div>
              <h3 className="text-xl font-bold text-gray-950">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CTA Panel */}
      <section id="cta_panel" className="pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-red-600 rounded-[32px] p-10 sm:p-16 relative overflow-hidden text-center text-white shadow-xl shadow-red-200">
          {/* Subtle background circles */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-red-500 rounded-full translate-x-1/3 -translate-y-1/3 blur-3xl opacity-60" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-red-700 rounded-full -translate-x-1/3 translate-y-1/3 blur-2xl opacity-40" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to Make <br className="sm:hidden" /> an Impact?
            </h2>
            <p className="text-red-100 text-sm sm:text-base leading-relaxed font-medium">
              Every ten seconds, a patient requires universal donor inputs in critical care environments. Your single verification might decide a patient's recoverability today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 bg-white text-red-600 font-bold rounded-[16px] shadow-lg hover:bg-red-50 transition-all text-center cursor-pointer text-sm tracking-wider uppercase"
              >
                Register as a Donor
              </Link>
              <Link
                to="/request-blood"
                className="w-full sm:w-auto px-8 py-4 bg-red-700 text-white font-bold border border-red-500 rounded-[16px] hover:bg-red-800 transition-all text-center cursor-pointer text-sm tracking-wider uppercase"
              >
                Request Critical Blood
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
