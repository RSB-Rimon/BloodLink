import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { BloodType, RequestUrgency } from '../types';
import { 
  PlusCircle, 
  User, 
  MapPin, 
  Phone, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Droplet,
  ArrowRight,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import { motion } from 'motion/react';

export const BloodRequestForm: React.FC = () => {
  const { user } = useAuth();
  const { addBloodRequest, loadingAction } = useData();
  const navigate = useNavigate();

  // Form State
  const [patientName, setPatientName] = useState('');
  const [bloodType, setBloodType] = useState<BloodType>('O-'); // Default to O- (highest demand)
  const [unitsNeeded, setUnitsNeeded] = useState<number>(2);
  const [hospital, setHospital] = useState('');
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState<RequestUrgency>('urgent');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);

    if (!patientName || !hospital || !location || !contactPhone || !notes) {
      setFormError('Please fill out all required clinical parameters.');
      return;
    }

    // Determine requestedBy ID
    const requestedById = user ? user.uid : 'anonymous-guest-id';

    try {
      await addBloodRequest({
        patientName,
        bloodType,
        unitsNeeded: Number(unitsNeeded),
        hospital,
        location,
        urgency,
        contactPhone,
        notes,
        requestedBy: requestedById,
      });

      setFormSuccess(true);
      // Reset
      setPatientName('');
      setHospital('');
      setLocation('');
      setContactPhone('');
      setNotes('');

      // Auto-jump to live feed
      setTimeout(() => {
        navigate('/emergency-feed');
      }, 2500);
    } catch (err) {
      setFormError('Failed to record blood requirement.');
    }
  };

  return (
    <div id="blood_request_page" className="min-h-screen bg-gray-50/30 py-12 text-left">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        
        {/* Banner guide */}
        {!user && (
          <div className="mb-6 p-5 bg-amber-50 border border-amber-100 rounded-[24px] text-xs text-amber-800 flex items-start gap-3 shadow-sm">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-black mb-1">Guest Request Mode Active</strong>
              <span className="font-medium leading-relaxed">You are not signed in. You can file a blood requirement as a simulated guest facility, but registering allows you to manage or mark the request as fulfilled in your personal dashboard.</span>
              <div className="mt-3 flex items-center gap-3">
                <Link to="/login" className="font-black text-amber-900 underline hover:text-amber-950">
                  Sign In First
                </Link>
                <span>•</span>
                <Link to="/register" className="font-black text-amber-900 underline hover:text-amber-950">
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-100 p-8 sm:p-12 rounded-[32px] shadow-sm relative overflow-hidden">
          {/* visual background accent */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-red-600" />

          {/* Form Title Header */}
          <div className="flex items-center space-x-4 mb-10">
            <div className="p-3.5 bg-red-50 text-red-600 rounded-2xl">
              <PlusCircle className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-950 tracking-tight leading-none">
                Request Blood
              </h1>
              <p className="text-xs text-gray-400 font-medium mt-1">
                Broadcast a validated blood request directly onto the live emergency match ticker.
              </p>
            </div>
          </div>

          {formError && (
            <div className="mb-6 p-4 bg-red-50 rounded-2xl text-xs text-red-600 font-bold">
              {formError}
            </div>
          )}

          {formSuccess ? (
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="text-center py-10 space-y-4"
            >
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto animate-bounce" />
              <h2 className="text-2xl font-black text-gray-950">Request Broadcasted!</h2>
              <p className="text-sm text-gray-400 max-w-sm mx-auto font-medium">
                Your emergency request has been registered in the database and synced on the live active donor alerts feed. Redirecting...
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Patient and Blood Type row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="pname" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Patient Name / Case Identifier
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      id="pname"
                      type="text"
                      required
                      placeholder="e.g. Liam Smith (Confidential okay)"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="req_btype" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Blood Group Needed
                  </label>
                  <select
                    id="req_btype"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value as BloodType)}
                    className="w-full py-3 px-3 border border-gray-200 rounded-xl text-xs font-extrabold focus:outline-none focus:border-red-500 bg-white transition-all"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Units and Urgency row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="units" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Units Needed (Whole blood, ml counts vary)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Droplet className="h-4 w-4 text-gray-400 fill-current" />
                    </div>
                    <input
                      id="units"
                      type="number"
                      required
                      min={1}
                      max={15}
                      value={unitsNeeded}
                      onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="urg" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Urgency Category
                  </label>
                  <select
                    id="urg"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as RequestUrgency)}
                    className="w-full py-3 px-3 border border-gray-200 rounded-xl text-xs font-extrabold focus:outline-none focus:border-red-500 bg-white capitalize transition-all"
                  >
                    <option value="normal">Normal (Standard surgical reserve)</option>
                    <option value="urgent">Urgent (Within 24 hours)</option>
                    <option value="emergency">Emergency (Immediate match required)</option>
                  </select>
                </div>
              </div>

              {/* Hospital and Location row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="hosp" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Hospital / Medical Center
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Activity className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      id="hosp"
                      type="text"
                      required
                      placeholder="e.g. UCSF Medical Center"
                      value={hospital}
                      onChange={(e) => setHospital(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="req_loc" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    City / Area Coordinates
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      id="req_loc"
                      type="text"
                      required
                      placeholder="e.g. San Francisco, CA"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Phone */}
              <div className="space-y-1">
                <label htmlFor="req_phone" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Direct Coordinator Phone Contact
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    id="req_phone"
                    type="tel"
                    required
                    placeholder="e.g. 415-555-0199"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 transition-all"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label htmlFor="req_notes" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Clinical Reminisces & Directives
                </label>
                <textarea
                  id="req_notes"
                  required
                  placeholder="Provide precise details of surgical schedules, case details, or target donor instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-red-500 min-h-[110px] transition-all"
                />
              </div>

              {/* Submit panel */}
              <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-1.5 text-xs text-gray-400 font-medium">
                  <ShieldCheck className="h-4 w-4 text-red-600" />
                  <span>Complies with clinical record protection acts.</span>
                </div>
                
                <button
                  id="submit_request_btn"
                  type="submit"
                  disabled={loadingAction}
                  className="w-full sm:w-auto px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-100 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>{loadingAction ? 'Broadcasting...' : 'Broadcast Requirement'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};
