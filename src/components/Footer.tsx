import React from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Heart, Shield, Award, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="footer_container" className="bg-gray-900 text-gray-400 border-t border-gray-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 shadow-md shadow-red-900/30">
                <Droplet className="h-5 w-5 text-white fill-current" />
              </div>
              <span className="font-sans text-lg font-black tracking-tighter text-white uppercase">
                Blood<span className="text-red-500">Link</span>
              </span>
            </div>
            <p className="text-xs font-semibold leading-relaxed text-gray-400 max-w-xs">
              Connecting critical blood donors with matching requests in real-time, leveraging modern technology to save lives.
            </p>
            <div className="flex space-x-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <span>© {new Date().getFullYear()} BloodLink Inc.</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-xs font-black text-white tracking-widest uppercase mb-4">
              Explore Platform
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-gray-400">
              <li>
                <Link to="/emergency-feed" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Emergency Feed
                </Link>
              </li>
              <li>
                <Link to="/search-donors" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Search Donors
                </Link>
              </li>
              <li>
                <Link to="/request-blood" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Request Blood
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Donor Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h3 className="text-xs font-black text-white tracking-widest uppercase mb-4">
              Resources & About
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-gray-400">
              <li>
                <Link to="/about" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  About BloodLink
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Contact Support
                </Link>
              </li>
              <li>
                <a href="#matrix" className="hover:text-red-400 transition-colors uppercase tracking-wider text-[10px]">
                  Compatibility Matrix
                </a>
              </li>
              <li>
                <span className="text-gray-500 italic text-[10px]">
                  v1.2.0 (Stable Preview)
                </span>
              </li>
            </ul>
          </div>

          {/* Impact/Trust Column */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-white tracking-widest uppercase mb-4">
              Safety & Verification
            </h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-2.5 text-xs">
                <Shield className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed text-gray-400">
                  <strong className="text-white block uppercase tracking-wider text-[10px] font-black">Secure Encryption</strong>
                  All medical and personal donor records are fully encrypted and permissioned.
                </span>
              </div>
              <div className="flex items-start space-x-2.5 text-xs">
                <Heart className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed text-gray-400">
                  <strong className="text-white block uppercase tracking-wider text-[10px] font-black">Validated Centers</strong>
                  Affiliated with state-certified hospitals and authorized collection points.
                </span>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500">
          <div className="flex space-x-6 mb-4 md:mb-0">
            <span className="hover:text-gray-300 transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-300 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-gray-300 transition-colors cursor-pointer">HIPAA Compliance</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span>Powered by</span>
            <Sparkles className="h-3 w-3 text-red-500 fill-current" />
            <span className="text-gray-400 font-semibold">AI Studio Build Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
