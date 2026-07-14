import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Droplet, 
  Heart, 
  ShieldCheck, 
  Users, 
  HelpCircle, 
  Activity, 
  CheckCircle2, 
  Clock,
  ArrowRight,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

export const About: React.FC = () => {
  return (
    <div id="about_page" className="min-h-screen bg-gray-50/30 py-12 text-left">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        
        {/* About Section Card */}
        <div className="bg-white border border-gray-100 rounded-[32px] p-8 sm:p-12 shadow-sm space-y-10">
          
          {/* Header */}
          <div className="space-y-4 pb-8 border-b border-gray-100">
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-3 py-1 rounded-md">
              Medical Platform Integrity
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-950 leading-none">
              About BloodLink Network
            </h1>
            <p className="text-gray-500 text-sm max-w-2xl leading-relaxed font-medium">
              We leverage real-time synchronization technology to bridge critical deficits in universal donor stocks. Our mission is to connect certified donors with matching medical situations transparently.
            </p>
          </div>

          {/* Three pillar columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {[
              {
                title: 'Instant Coordination',
                desc: 'Bypassing archaic calling chains, we dispatch secure instant SMS directives to compatible regional donors, slashing average match times by 80%.',
                icon: Clock
              },
              {
                title: 'HIPAA & Privacy Priority',
                desc: 'All user data is strictly encrypted. We proxy matching numbers safely so personal coordinator hotlines are guarded from general index searches.',
                icon: ShieldCheck
              },
              {
                title: 'Verified Health Centers',
                desc: 'We coordinate with licensed local hospital facilities and Red Cross hubs to ensure all matching procedures are monitored under certified regulations.',
                icon: CheckCircle2
              }
            ].map(pillar => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="space-y-3 p-6 bg-gray-50/50 rounded-[20px] border border-gray-100">
                  <div className="p-2.5 bg-red-50 text-red-600 rounded-xl inline-block shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="font-extrabold text-gray-950 text-sm">{pillar.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-medium">{pillar.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Donor eligibility checklist */}
          <div className="space-y-4 pt-4">
            <h3 className="text-xl font-black text-gray-950 flex items-center space-x-1.5">
              <Info className="h-5 w-5 text-red-600" />
              <span>Eligibility Guidelines</span>
            </h3>
            <p className="text-xs text-gray-400 font-medium">
              Before scheduling appointments or responding to active emergencies, verify that you comply with general eligibility guidelines:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ul className="space-y-3 text-xs text-gray-500 font-medium">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Age Limit:</strong> Must be between 18 and 65 years old (specific exceptions apply up to 75).</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Weight Check:</strong> Must weigh at least 50 kg (110 lbs) in healthy standing.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Health Standing:</strong> Free of active cold, flu, sore throat or feverish symptoms on donation day.</span>
                </li>
              </ul>

              <ul className="space-y-3 text-xs text-gray-500 font-medium font-medium">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Safe Intervals:</strong> At least 8 weeks (56 days) between whole blood donation slots.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Clinical Prep:</strong> Well-hydrated with a low-fat, iron-rich meal consumed within 4 hours prior.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span><strong>Travel Check:</strong> No high-risk malaria or epidemic zone travel within 12 preceding months.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Call to action card */}
          <div className="p-8 bg-red-600 rounded-[24px] text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg shadow-red-100">
            <div className="space-y-1">
              <h4 className="font-black text-xl">Help Solve the Critical Deficit</h4>
              <p className="text-xs text-red-100 max-w-lg font-medium">
                Your single registered action could decide a clinical outcome near you. Join as a donor in under two minutes.
              </p>
            </div>
            <Link
              to="/register"
              className="px-6 py-3.5 bg-white text-red-600 font-bold rounded-xl text-xs uppercase tracking-wider shadow-md transition-all hover:bg-red-50 shrink-0 cursor-pointer"
            >
              Become a Donor
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};
