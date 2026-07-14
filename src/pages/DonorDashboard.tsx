import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { BloodType, DonationAppointment } from '../types';
import { 
  Heart, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  Settings, 
  User, 
  Activity, 
  Award, 
  TrendingUp, 
  Check, 
  X,
  Droplet,
  ChevronRight,
  ShieldCheck,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const DonorDashboard: React.FC = () => {
  const { user, updateUserProfile, loading: authLoading } = useAuth();
  const { 
    appointments, 
    bloodRequests, 
    scheduleAppointment, 
    updateAppointmentStatus, 
    updateBloodRequestStatus,
    donateToRequest,
    loadingAction 
  } = useData();

  // Donor view tabs: 'overview' | 'badges' | 'profile'
  const [donorTab, setDonorTab] = useState<'overview' | 'badges' | 'profile'>('overview');
  
  // Recipient view tabs: 'requests' | 'new-request' | 'profile'
  const [recipientTab, setRecipientTab] = useState<'requests' | 'profile'>('requests');

  // Appointment scheduling state
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [appDate, setAppDate] = useState('');
  const [appTime, setAppTime] = useState('');
  const [appHospital, setAppHospital] = useState('UCSF Donation Hub');
  const [appNotes, setAppNotes] = useState('');
  const [schedError, setSchedError] = useState<string | null>(null);
  const [schedSuccess, setSchedSuccess] = useState(false);

  // Profile Edit fields
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editLocation, setEditLocation] = useState(user?.location || '');
  const [editWeight, setEditWeight] = useState(user?.weight || 65);
  const [editAge, setEditAge] = useState(user?.age || 25);
  const [editIsAvailable, setEditIsAvailable] = useState(user?.isAvailable ?? true);
  const [profileSuccess, setProfileSuccess] = useState(false);

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto animate-bounce" />
          <p className="text-gray-500">Please sign in to view your dashboard.</p>
        </div>
      </div>
    );
  }

  // Filter schedules matching the current donor
  const myAppointments = appointments.filter(a => a.donorId === user.uid);
  const pendingAppointments = myAppointments.filter(a => a.status === 'scheduled');
  const completedAppointments = myAppointments.filter(a => a.status === 'completed');

  // Filter requests submitted by this recipient
  const myRequests = bloodRequests.filter(r => r.requestedBy === user.uid);

  // Active compatible emergency requests for this donor
  const getCompatibleRequests = () => {
    return bloodRequests.filter(req => {
      if (req.status !== 'pending') return false;
      // Simple compatibility logic:
      // O- can donate to anyone.
      // Other groups must match group compatibility.
      if (user.bloodType === 'O-') return true;
      if (req.bloodType === user.bloodType) return true;
      if (req.bloodType === 'AB+') return true; // AB+ is universal receiver
      return false;
    });
  };

  const compatibleRequests = getCompatibleRequests();

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchedError(null);
    setSchedSuccess(false);

    if (!appDate || !appTime || !appHospital) {
      setSchedError('Please fill out date, time, and facility.');
      return;
    }

    try {
      await scheduleAppointment({
        donorId: user.uid,
        donorName: user.name,
        bloodType: user.bloodType,
        units: 1, // Default to 1 unit scheduled
        date: appDate,
        time: appTime,
        hospital: appHospital,
        notes: appNotes || 'Regular whole blood donation.'
      });
      setSchedSuccess(true);
      setAppDate('');
      setAppTime('');
      setAppNotes('');
      setTimeout(() => {
        setShowScheduleForm(false);
        setSchedSuccess(false);
      }, 2000);
    } catch (err) {
      setSchedError('Failed to record schedule.');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(false);
    try {
      await updateUserProfile({
        name: editName,
        phone: editPhone,
        location: editLocation,
        weight: Number(editWeight),
        age: Number(editAge),
        isAvailable: editIsAvailable
      });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailability = async () => {
    try {
      const newAvail = !user.isAvailable;
      await updateUserProfile({ isAvailable: newAvail });
      setEditIsAvailable(newAvail);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="donor_dashboard" className="min-h-screen bg-gray-50/30 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero card */}
        <div className="bg-white border border-gray-100 rounded-[32px] p-8 mb-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-left relative overflow-hidden">
          {/* subtle accent glow */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-50 rounded-full translate-x-6 -translate-y-6" />

          <div className="flex items-center space-x-4 relative z-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-red-600 text-white font-black text-2xl shadow-lg shadow-red-200">
              {user.bloodType}
            </div>
            <div>
              <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase bg-red-50 px-2 py-0.5 rounded-md">Welcome back,</span>
              <h2 className="text-3xl font-black text-gray-950 tracking-tight mt-1 leading-none">
                {user.name}
              </h2>
              <p className="text-xs text-gray-400 font-medium capitalize mt-1.5">
                Registered Profile: <strong className="text-gray-700 font-bold">{user.role}</strong> • Joined in {user.createdAt ? new Date(user.createdAt).toLocaleDateString([], {month: 'long', year: 'numeric'}) : '2026'}
              </p>
            </div>
          </div>

          {/* Quick Stats Capsule or Actions */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto relative z-10">
            {user.role === 'donor' ? (
              <>
                {/* Availability status pill */}
                <button
                  onClick={toggleAvailability}
                  className={`flex items-center space-x-2 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer border ${
                    user.isAvailable 
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-gray-100 border-gray-200 text-gray-500'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${user.isAvailable ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                  <span>{user.isAvailable ? 'Available for emergency match' : 'Offline / Unavailable'}</span>
                </button>

                <button
                  id="schedule_nav_btn"
                  onClick={() => setShowScheduleForm(true)}
                  className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-5 rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Schedule Donation</span>
                </button>
              </>
            ) : (
              <a
                href="#/request-blood"
                className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-5 rounded-xl shadow-md shadow-red-200 transition-all text-center"
              >
                <Plus className="h-4 w-4" />
                <span>Request Blood</span>
              </a>
            )}
          </div>
        </div>

        {/* -------------------- 1. DONOR DASHBOARD VIEW -------------------- */}
        {user.role === 'donor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Nav menu Column */}
            <div className="lg:col-span-3 flex flex-col space-y-1.5 bg-white border border-gray-100 p-4 rounded-[24px] shadow-sm text-left">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3.5 mb-2 block">
                Dashboard Menu
              </span>
              {[
                { id: 'overview', name: 'Overview & Schedules', icon: Calendar },
                { id: 'badges', name: 'Impact & Badges', icon: Award },
                { id: 'profile', name: 'Profile Settings', icon: Settings },
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setDonorTab(tab.id as any)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      donorTab === tab.id
                        ? 'bg-red-50 text-red-600 shadow-inner'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Tab Content Column */}
            <div className="lg:col-span-9 space-y-8">
              
              {/* SCHEDULE APPOINTMENT MODAL OVERLAY */}
              <AnimatePresence>
                {showScheduleForm && (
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
                      className="bg-white border border-gray-100 w-full max-w-lg p-6 sm:p-8 rounded-3xl shadow-2xl relative text-left"
                    >
                      <button
                        onClick={() => setShowScheduleForm(false)}
                        className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-900 bg-gray-100 rounded-full transition-all cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      <div className="flex items-center space-x-3 mb-6">
                        <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                          <Calendar className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Schedule Whole Blood Donation</h3>
                          <p className="text-xs text-gray-400">Schedule at a certified donation hub nearby.</p>
                        </div>
                      </div>

                      {schedError && (
                        <div className="mb-4 p-3 bg-red-50 rounded-xl text-xs text-red-600">
                          {schedError}
                        </div>
                      )}

                      {schedSuccess && (
                        <div className="mb-4 p-3 bg-green-50 rounded-xl text-xs text-green-700 flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 shrink-0" />
                          <span>Appointment successfully scheduled!</span>
                        </div>
                      )}

                      <form onSubmit={handleScheduleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500">Preferred Date</label>
                            <input
                              type="date"
                              required
                              value={appDate}
                              onChange={(e) => setAppDate(e.target.value)}
                              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500">Preferred Time</label>
                            <input
                              type="time"
                              required
                              value={appTime}
                              onChange={(e) => setAppTime(e.target.value)}
                              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-gray-500">Donation Center Facility</label>
                          <select
                            value={appHospital}
                            onChange={(e) => setAppHospital(e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 bg-white"
                          >
                            <option value="UCSF Donation Hub">UCSF Donation Hub (San Francisco)</option>
                            <option value="Red Cross Center - San Jose">Red Cross Center (San Jose)</option>
                            <option value="Alta Bates Hub - Oakland">Alta Bates Hub (Oakland)</option>
                            <option value="Stanford Hospital Hub">Stanford Hospital Hub (Palo Alto)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-gray-500">Notes / Prep Instructions (Optional)</label>
                          <textarea
                            placeholder="Write any health remarks or requests..."
                            value={appNotes}
                            onChange={(e) => setAppNotes(e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 min-h-[80px]"
                          />
                        </div>

                        <div className="pt-4 flex justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => setShowScheduleForm(false)}
                            className="px-4 py-2.5 text-xs font-bold border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={loadingAction}
                            className="px-5 py-2.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                          >
                            {loadingAction ? 'Scheduling...' : 'Confirm Schedule'}
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* TAB 1: OVERVIEW & SCHEDULES */}
              {donorTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  {/* Micro Stats Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm text-left flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-gray-400 block">Total Donations</span>
                        <strong className="text-2xl font-extrabold text-gray-900">{user.donationCount || 0}</strong>
                        <span className="text-[10px] text-gray-400 block mt-0.5">Verified complete units</span>
                      </div>
                      <div className="p-3 bg-red-50 text-red-600 rounded-2xl shrink-0">
                        <Droplet className="h-6 w-6 fill-current" />
                      </div>
                    </div>

                    <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm text-left flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-gray-400 block">Estimated Lives Saved</span>
                        <strong className="text-2xl font-extrabold text-red-600">{(user.donationCount || 0) * 3}</strong>
                        <span className="text-[10px] text-gray-400 block mt-0.5">3 lives per whole donation</span>
                      </div>
                      <div className="p-3 bg-red-50 text-red-600 rounded-2xl shrink-0">
                        <Heart className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm text-left flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-gray-400 block">Hero Level Badge</span>
                        <strong className="text-lg font-bold text-gray-900 block truncate">
                          {user.donationCount >= 10 ? 'Centurion Hero' : user.donationCount >= 5 ? 'Frequent Giver' : user.donationCount >= 1 ? 'Lifesaver' : 'New Hero'}
                        </strong>
                        <span className="text-[10px] text-gray-400 block">Verified credentials</span>
                      </div>
                      <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl shrink-0">
                        <Award className="h-6 w-6" />
                      </div>
                    </div>
                  </div>

                  {/* Appointments & Schedules Panel */}
                  <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm text-left space-y-6">
                    <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">My Donation Appointments</h3>
                        <p className="text-xs text-gray-400">Scheduled slots or completed record statements.</p>
                      </div>
                      <button
                        onClick={() => setShowScheduleForm(true)}
                        className="inline-flex items-center space-x-1 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Schedule New</span>
                      </button>
                    </div>

                    {pendingAppointments.length === 0 && completedAppointments.length === 0 ? (
                      <div className="text-center py-10 space-y-3">
                        <Calendar className="h-10 w-10 text-gray-300 mx-auto" />
                        <div className="text-sm font-bold text-gray-600">No scheduled appointments</div>
                        <p className="text-xs text-gray-400 max-w-xs mx-auto">
                          You haven't scheduled any donation slots yet. Tap "Schedule New" above to register a donation.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pendingAppointments.map((app) => (
                          <div 
                            key={app.id} 
                            className="p-4 border border-red-100 bg-red-50/10 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                          >
                            <div className="flex items-start space-x-3 text-left">
                              <div className="p-2.5 bg-red-100 text-red-600 rounded-xl shrink-0">
                                <Calendar className="h-5 w-5" />
                              </div>
                              <div>
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-red-100 text-red-700 tracking-wider mb-1">
                                  Scheduled
                                </span>
                                <h4 className="font-bold text-sm text-gray-900">{app.hospital}</h4>
                                <p className="text-xs text-gray-400 mt-0.5 flex items-center space-x-1">
                                  <Clock className="h-3 w-3 inline shrink-0" />
                                  <span>{app.date} • {app.time}</span>
                                </p>
                                {app.notes && <p className="text-xs text-gray-500 mt-1 italic">"{app.notes}"</p>}
                              </div>
                            </div>

                            <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                              <button
                                onClick={() => updateAppointmentStatus(app.id, 'cancelled')}
                                className="px-3 py-1.5 border border-gray-200 hover:bg-gray-100 text-gray-500 font-bold text-xs rounded-xl transition-all cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => updateAppointmentStatus(app.id, 'completed')}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                              >
                                Mark Completed
                              </button>
                            </div>
                          </div>
                        ))}

                        {/* Completed historical record */}
                        {completedAppointments.map((app) => (
                          <div 
                            key={app.id} 
                            className="p-4 border border-gray-100 bg-white rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                          >
                            <div className="flex items-start space-x-3 text-left">
                              <div className="p-2.5 bg-gray-50 text-gray-400 rounded-xl shrink-0">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                              </div>
                              <div>
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-green-50 text-green-700 tracking-wider mb-1">
                                  Completed Record
                                </span>
                                <h4 className="font-bold text-sm text-gray-900">{app.hospital}</h4>
                                <p className="text-xs text-gray-400 mt-0.5">
                                  {app.date} • {app.units} Unit • Whole Blood donation logged
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Compatible emergency requests panel */}
                  <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm text-left space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Compatible Active Emergencies</h3>
                      <p className="text-xs text-gray-400">Requests matching your compatible blood type nearby.</p>
                    </div>

                    {compatibleRequests.length === 0 ? (
                      <div className="p-6 bg-gray-50 rounded-2xl text-center text-xs text-gray-500">
                        No active emergencies compatible with your group group currently. Check back later!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {compatibleRequests.slice(0, 4).map((req) => (
                          <div key={req.id} className="p-4 border border-gray-100 rounded-2xl flex flex-col justify-between hover:border-red-200 transition-all">
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold uppercase bg-red-50 text-red-600 px-2 py-0.5 rounded-md">
                                  {req.urgency}
                                </span>
                                <span className="text-xs font-extrabold text-red-600 bg-red-100/50 px-2.5 py-1 rounded-xl">
                                  {req.bloodType} Match
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-gray-900">Hospital: {req.hospital}</h4>
                              <p className="text-xs text-gray-400">{req.notes}</p>
                            </div>

                            <div className="pt-4 mt-3 border-t border-gray-50 flex items-center justify-between">
                              <span className="text-[10px] text-gray-400">Needs: {req.unitsNeeded} Units</span>
                              <button
                                onClick={() => donateToRequest(req.id, user.uid, 1)}
                                className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                              >
                                I can donate
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </motion.div>
              )}

              {/* TAB 2: IMPACT & BADGES */}
              {donorTab === 'badges' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm text-left space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">My Verifiable Lifesaver Badges</h3>
                    <p className="text-xs text-gray-400">Badges are awarded for completing donations and supporting active requests.</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                    {[
                      { id: 'first', name: 'First Step', desc: 'Registered on BloodLink', active: true, icon: User },
                      { id: 'lifesaver', name: 'Lifesaver Badge', desc: 'Completed 1 verified donation', active: (user.donationCount || 0) >= 1, icon: Heart },
                      { id: 'frequent', name: 'Frequent Giver', desc: 'Completed 5 verified donations', active: (user.donationCount || 0) >= 5, icon: TrendingUp },
                      { id: 'centurion', name: 'Centurion Hero', desc: 'Completed 10 verified donations', active: (user.donationCount || 0) >= 10, icon: Award }
                    ].map(badge => {
                      const Icon = badge.icon;
                      return (
                        <div 
                          key={badge.id}
                          className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-between space-y-3 transition-all ${
                            badge.active
                              ? 'bg-red-50/30 border-red-200/50 shadow-sm'
                              : 'bg-gray-50/50 border-gray-100 opacity-50'
                          }`}
                        >
                          <div className={`p-3 rounded-full ${badge.active ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-gray-200 text-gray-400'}`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-gray-900 truncate">{badge.name}</h4>
                            <p className="text-[10px] text-gray-400 mt-1 max-w-[120px] mx-auto leading-normal">{badge.desc}</p>
                          </div>
                          {badge.active ? (
                            <span className="text-[9px] font-bold uppercase text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                              Unlocked
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold uppercase text-gray-400">
                              Locked
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-500 leading-relaxed border border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-1 flex items-center space-x-1">
                      <ShieldCheck className="h-4 w-4 text-red-500 shrink-0" />
                      <span>About Verified Badges</span>
                    </h4>
                    All completed appointments at authorized clinics undergo digital validator signature sync. After completing a donation, the staff logs your reference, updating your dashboard badge automatically.
                  </div>
                </motion.div>
              )}

              {/* TAB 3: PROFILE SETTINGS */}
              {donorTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm text-left"
                >
                  <div className="border-b border-gray-50 pb-4 mb-6">
                    <h3 className="text-lg font-bold text-gray-900">Profile Settings</h3>
                    <p className="text-xs text-gray-400">Manage your private details and emergency availability toggles.</p>
                  </div>

                  {profileSuccess && (
                    <div className="mb-6 p-3 bg-green-50 rounded-xl text-xs text-green-700 flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>Profile updated successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Full Name</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Phone Contact</label>
                        <input
                          type="text"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Location / Area</label>
                        <input
                          type="text"
                          required
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Age</label>
                        <input
                          type="number"
                          required
                          min={18}
                          max={75}
                          value={editAge}
                          onChange={(e) => setEditAge(Number(e.target.value))}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Weight (kg)</label>
                        <input
                          type="number"
                          required
                          min={45}
                          value={editWeight}
                          onChange={(e) => setEditWeight(Number(e.target.value))}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <input
                          id="edit_avail"
                          type="checkbox"
                          checked={editIsAvailable}
                          onChange={(e) => setEditIsAvailable(e.target.checked)}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                        />
                        <label htmlFor="edit_avail" className="text-xs font-semibold text-gray-600">
                          Broadcast availability status on active maps and search indexes.
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                      >
                        {authLoading ? 'Saving...' : 'Save Settings'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

            </div>
          </div>
        )}

        {/* -------------------- 2. RECIPIENT DASHBOARD VIEW -------------------- */}
        {user.role === 'recipient' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Nav menu Column */}
            <div className="lg:col-span-3 flex flex-col space-y-1.5 bg-white border border-gray-100 p-4 rounded-[24px] shadow-sm text-left">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3.5 mb-2 block">
                Facility Admin
              </span>
              {[
                { id: 'requests', name: 'My Blood Requests', icon: Activity },
                { id: 'profile', name: 'Facility Profile', icon: Settings },
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setRecipientTab(tab.id as any)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      recipientTab === tab.id
                        ? 'bg-red-50 text-red-600 shadow-inner'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Tab Content Column */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* TAB 1: MY BLOOD REQUESTS */}
              {recipientTab === 'requests' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Submitted Blood Requests</h3>
                        <p className="text-xs text-gray-400">Track matched donors and fulfillment status.</p>
                      </div>
                      <a
                        href="#/request-blood"
                        className="inline-flex items-center space-x-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>New Request</span>
                      </a>
                    </div>

                    {myRequests.length === 0 ? (
                      <div className="text-center py-10 space-y-3">
                        <Activity className="h-10 w-10 text-gray-300 mx-auto" />
                        <div className="text-sm font-bold text-gray-600">No requests filed yet</div>
                        <p className="text-xs text-gray-400 max-w-xs mx-auto">
                          You haven't posted any blood requests on the emergency network yet. Tap "New Request" to create one.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {myRequests.map((req) => (
                          <div 
                            key={req.id} 
                            className="p-5 border border-gray-100 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  req.status === 'fulfilled' 
                                    ? 'bg-green-100 text-green-700' 
                                    : req.status === 'cancelled'
                                      ? 'bg-gray-100 text-gray-500'
                                      : 'bg-red-50 text-red-600'
                                }`}>
                                  {req.status}
                                </span>
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-gray-50 text-gray-600 border border-gray-200`}>
                                  {req.urgency}
                                </span>
                              </div>
                              <h4 className="font-bold text-gray-900">Patient: {req.patientName} ({req.bloodType})</h4>
                              <p className="text-xs text-gray-400">
                                Needed: <strong className="text-gray-700">{req.unitsNeeded} Units</strong> at {req.hospital}
                              </p>
                              
                              {/* progress bar */}
                              <div className="pt-2 w-64">
                                <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                                  <span>Progress ({req.unitsReceived}/{req.unitsNeeded} Units)</span>
                                  <span>{Math.round((req.unitsReceived / req.unitsNeeded) * 100)}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-1.5">
                                  <div 
                                    className="bg-red-500 h-1.5 rounded-full" 
                                    style={{ width: `${(req.unitsReceived / req.unitsNeeded) * 100}%` }}
                                  />
                                </div>
                              </div>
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
                                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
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

              {/* TAB 2: FACILITY PROFILE */}
              {recipientTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm text-left"
                >
                  <div className="border-b border-gray-50 pb-4 mb-6">
                    <h3 className="text-lg font-bold text-gray-900">Facility Information</h3>
                    <p className="text-xs text-gray-400">Update clinic parameters and contact details.</p>
                  </div>

                  {profileSuccess && (
                    <div className="mb-6 p-3 bg-green-50 rounded-xl text-xs text-green-700 flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>Facility settings updated successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Institution Name</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Facility Hot-line Contact</label>
                        <input
                          type="text"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Primary Office Address</label>
                      <input
                        type="text"
                        required
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-50 flex justify-end">
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        {authLoading ? 'Saving...' : 'Update Facility'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
