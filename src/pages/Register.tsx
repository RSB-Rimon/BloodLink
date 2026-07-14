import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BloodType, UserRole } from '../types';
import { 
  Droplet, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  ShieldAlert, 
  ArrowRight, 
  ArrowLeft,
  Calendar,
  Weight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Register: React.FC = () => {
  const { register, error, clearError, loading } = useAuth();
  const navigate = useNavigate();

  // Registration Multi-step index
  const [step, setStep] = useState(1);

  // Form Fields
  const [role, setRole] = useState<UserRole>('donor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bloodType, setBloodType] = useState<BloodType>('O+');
  const [age, setAge] = useState<number>(25);
  const [weight, setWeight] = useState<number>(65);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  const [formError, setFormError] = useState<string | null>(null);

  const validateStep1 = () => {
    if (!email || !password || !confirmPassword || !name) {
      setFormError('Please fill out all required credentials.');
      return false;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return false;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!phone || !location) {
      setFormError('Please fill out contact details.');
      return;
    }

    if (role === 'donor') {
      if (age < 18 || age > 75) {
        setFormError('Donors must be between 18 and 75 years of age.');
        return;
      }
      if (weight < 50) {
        setFormError('Donors must weigh at least 50 kg (110 lbs).');
        return;
      }
    }

    try {
      await register(email, password, {
        role,
        name,
        phone,
        location,
        bloodType: role === 'donor' ? bloodType : 'O+' as BloodType, // Default safe group for recipient
        age: Number(age),
        weight: Number(weight),
        isAvailable
      });
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Registration failed. Check parameters and try again.');
    }
  };

  return (
    <div id="register_page" className="min-h-[calc(100vh-4rem)] flex items-center justify-center relative py-16 px-4 sm:px-6 lg:px-8 bg-gray-50/30">
      
      {/* Background visual graphics */}
      <div className="absolute top-10 right-10 w-48 h-48 bg-red-100 rounded-full blur-3xl opacity-40" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-red-200 rounded-full blur-3xl opacity-20" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        
        {/* Back navigation link */}
        <div className="text-left">
          <Link to="/" className="inline-flex items-center space-x-1 text-xs font-black uppercase tracking-wider text-gray-400 hover:text-red-600 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Card Header */}
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-200 mb-4"
          >
            <Droplet className="h-6 w-6 fill-current" />
          </motion.div>
          <h2 className="text-4xl font-black tracking-tight text-gray-950 leading-none">
            Join Network
          </h2>
          <p className="mt-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Already have an account?{' '}
            <Link to="/login" className="font-black text-red-600 hover:text-red-700 transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        {/* Form container */}
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
          
          {/* Step Indicator */}
          <div className="flex items-center justify-between mb-6 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            <span>Step {step} of 2</span>
            <div className="flex space-x-1">
              <span className={`h-1.5 w-6 rounded-full transition-all ${step === 1 ? 'bg-red-600' : 'bg-gray-200'}`} />
              <span className={`h-1.5 w-6 rounded-full transition-all ${step === 2 ? 'bg-red-600' : 'bg-gray-200'}`} />
            </div>
          </div>

          {(formError || error) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-600 flex items-start space-x-2 text-left font-medium">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{formError || error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-4 text-left"
                >
                  {/* Role Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                      Sign Up As
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('donor')}
                        className={`py-3 text-center font-black text-xs uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                          role === 'donor'
                            ? 'bg-red-50 border-red-500 text-red-600 shadow-inner'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Blood Donor
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('recipient')}
                        className={`py-3 text-center font-black text-xs uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                          role === 'recipient'
                            ? 'bg-red-50 border-red-500 text-red-600 shadow-inner'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Recipient
                      </button>
                    </div>
                  </div>

                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                      Full Name / Entity Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="John Doe / City Hospital"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Email field */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Password fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="pass" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          id="pass"
                          type="password"
                          required
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="conf_pass" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          id="conf_pass"
                          type="password"
                          required
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    id="register_next_btn"
                    type="button"
                    onClick={handleNextStep}
                    className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider py-4 rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                  >
                    <span>Continue Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4 text-left"
                >
                  {/* Phone & Location fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="phone" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Phone className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          id="phone"
                          type="tel"
                          required
                          placeholder="415-555-0199"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="loc" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Location / City
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <MapPin className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          id="loc"
                          type="text"
                          required
                          placeholder="San Francisco, CA"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Donor Specific parameters */}
                  {role === 'donor' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label htmlFor="btype" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Blood Group
                          </label>
                          <select
                            id="btype"
                            value={bloodType}
                            onChange={(e) => setBloodType(e.target.value as BloodType)}
                            className="w-full py-3 px-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 bg-white"
                          >
                            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="age" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Age (Years)
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Calendar className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                              id="age"
                              type="number"
                              min={18}
                              max={75}
                              required
                              value={age}
                              onChange={(e) => setAge(Number(e.target.value))}
                              className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="weight" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Weight (kg)
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Weight className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                              id="weight"
                              type="number"
                              min={40}
                              required
                              value={weight}
                              onChange={(e) => setWeight(Number(e.target.value))}
                              className="w-full pl-9 pr-3 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Availability Checkbox Toggle */}
                      <div className="flex items-center space-x-2.5 py-2">
                        <input
                          id="avail_chk"
                          type="checkbox"
                          checked={isAvailable}
                          onChange={(e) => setIsAvailable(e.target.checked)}
                          className="h-4 w-4 rounded text-red-600 focus:ring-red-500 border-gray-300"
                        />
                        <label htmlFor="avail_chk" className="text-xs font-bold text-gray-600 select-none">
                          I am currently available for emergency blood match events.
                        </label>
                      </div>
                    </>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="col-span-1 flex items-center justify-center space-x-1 border border-gray-200 hover:bg-gray-50 text-gray-500 font-black text-xs uppercase tracking-wider py-4 rounded-xl transition-all cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back</span>
                    </button>
                    <button
                      id="register_submit_btn"
                      type="submit"
                      disabled={loading}
                      className="col-span-2 flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider py-4 rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
                    >
                      <span>{loading ? 'Creating...' : 'Register'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

        </div>
      </div>
    </div>
  );
};
