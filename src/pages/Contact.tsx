import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  HelpCircle, 
  ChevronDown, 
  CheckCircle,
  MessageSquare,
  ShieldCheck,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Contact: React.FC = () => {
  // Accordion active index
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !msg) return;

    setSuccess(true);
    setName('');
    setEmail('');
    setMsg('');
    setTimeout(() => setSuccess(false), 3000);
  };

  const faqs = [
    {
      q: 'Is donating blood safe on this platform?',
      a: 'Absolutely. BloodLink simply coordinates and schedules donation slots. The actual physical donation is performed entirely at licensed, certified medical centers under strict sterile conditions using disposable single-use tools.'
    },
    {
      q: 'How often am I permitted to donate whole blood?',
      a: 'Healthy donors can safely donate whole blood every 56 days (8 weeks). For double red cells, the safe waiting interval is 112 days (16 weeks).'
    },
    {
      q: 'Who qualifies as a universal donor?',
      a: 'Individuals with O-Negative (O-) blood group are universal donors. Their red blood cells are compatible with all other blood types during critical trauma transfusions.'
    },
    {
      q: 'Are my medical records and phone contact parameters private?',
      a: 'Yes. BloodLink complies with clinic records protection directives. We route compatibility matching and communications through secure proxy numbers, keeping your phone number hidden from open database searches.'
    }
  ];

  return (
    <div id="contact_page" className="min-h-screen bg-gray-50/30 py-12 text-left">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Coordinates & FAQs */}
          <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
            
            <div className="bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-6">
              <div>
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2.5 py-1 rounded-md">
                  Emergency Support Desk
                </span>
                <h2 className="text-3xl font-black text-gray-950 tracking-tight mt-2">
                  Contact Coordinates
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  Direct hotlines for medical institutions, hospitals, and emergency donor support.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-gray-50/50 border border-gray-100 rounded-2xl flex items-start space-x-3 text-left">
                  <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <strong className="text-xs text-gray-950 block font-extrabold">Emergency Support</strong>
                    <span className="text-sm text-red-600 font-black block mt-0.5">415-555-0100</span>
                    <span className="text-[10px] text-gray-400 font-medium">24/7 matching dispatch</span>
                  </div>
                </div>

                <div className="p-5 bg-gray-50/50 border border-gray-100 rounded-2xl flex items-start space-x-3 text-left">
                  <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <strong className="text-xs text-gray-950 block font-extrabold">HQ Coordination Desk</strong>
                    <span className="text-sm text-gray-700 font-black block mt-0.5">desk@bloodlink.org</span>
                    <span className="text-[10px] text-gray-400 font-medium font-medium">Response within 2 hours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Accordion FAQ Box */}
            <div className="bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm space-y-4">
              <h3 className="font-black text-gray-950 flex items-center space-x-1.5 text-lg border-b border-gray-100 pb-3">
                <HelpCircle className="h-5 w-5 text-red-600" />
                <span>Frequently Asked Inquiries</span>
              </h3>

              <div className="space-y-2">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="border border-gray-100 rounded-2xl overflow-hidden transition-all">
                    <button
                      onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between p-4 bg-gray-50/50 hover:bg-gray-50 text-left text-xs font-black text-gray-800 transition-all cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 text-gray-400 shrink-0 transition-transform duration-200 ${activeFaq === idx ? 'rotate-180 text-red-500' : ''}`} />
                    </button>
                    
                    <AnimatePresence>
                      {activeFaq === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="bg-white p-4 text-xs text-gray-500 leading-relaxed border-t border-gray-100 font-medium"
                        >
                          {faq.a}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Support Ticket Form */}
          <div className="lg:col-span-5 bg-white border border-gray-100 p-8 rounded-[28px] shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-red-100 text-red-600 rounded-xl">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-950">Support Ticket</h3>
                  <p className="text-xs text-gray-400 font-medium">File a message directly with HQ coordinators.</p>
                </div>
              </div>

              {success && (
                <div className="p-3.5 bg-green-50 rounded-xl text-xs text-green-700 font-medium flex items-center space-x-1.5 animate-pulse">
                  <CheckCircle className="h-4 w-4 shrink-0" />
                  <span>Ticket successfully compiled! Response queued.</span>
                </div>
              )}

              <form onSubmit={handleContactSubmit} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Carter"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-red-500 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Your Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="j.carter@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-red-500 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">File Message Inquiry</label>
                  <textarea
                    required
                    placeholder="How can our HQ desk help with your clinic configuration or donor credentials?"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-red-500 min-h-[110px] font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md shadow-red-200 transition-all flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Ticket</span>
                </button>
              </form>
            </div>

            <div className="pt-6 mt-6 border-t border-gray-100 flex items-center space-x-1.5 text-[10px] text-gray-400 font-medium">
              <ShieldCheck className="h-4 w-4 text-green-500 shrink-0" />
              <span>Ticket routing complies with medical credential security logs.</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
