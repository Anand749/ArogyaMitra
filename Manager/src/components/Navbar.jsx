import { useState, useRef, useEffect } from 'react';
import { UserCircle, Bell, LogOut, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationBarVisible, setIsNotificationBarVisible] = useState(true);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const logout = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {}
    navigate('/');
  };

  return (
    <>
      {/* Main Navbar with z-index of 50 */}
    <div className="fixed top-0 right-0 w-full h-16 bg-white/80 backdrop-blur-md border-b 
                 border-sky-200/70 pr-4 lg:pl-64 z-50 shadow-sm">
  <div className="h-full flex items-center justify-between">
    
    <h1 className="text-4xl font-semibold text-sky-900 font-['Roboto']">
      Arogya Drishti
    </h1>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-sky-50 rounded-lg relative" aria-label="Notifications">
              <Bell size={20} className="text-sky-700" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>
            <div className="relative" ref={menuRef}>
              <button onClick={() => setIsUserMenuOpen((prev) => !prev)} className="flex items-center gap-2 px-3 py-2 hover:bg-sky-50 rounded-lg">
                <div className="relative">
                  <UserCircle size={24} className="text-sky-700" />
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-gray-700">Dr. Sharma</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Zap size={12} className="text-yellow-500" />
                    Active
                  </div>
                </div>
              </button>
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden">
                  <div className="px-3 py-2 bg-gradient-to-r from-sky-50 to-sky-100 border-b border-gray-100">
                    <div className="text-sm font-medium text-gray-800">Dr. Sharma</div>
                    <div className="text-xs text-gray-500">Health Manager</div>
                  </div>
                  <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50">
                    <LogOut size={16} className="text-rose-600" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* UPDATED: Changed z-index to 40 to sit just below the main navbar */}
      {isNotificationBarVisible && (
        <div className="fixed top-16 right-0 w-full lg:pl-64 z-40">
          <div className="bg-gradient-to-r from-sky-700 to-sky-800 text-white px-4 py-2 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse flex-shrink-0"></div>
                <div className="overflow-hidden flex-1">
                  <div className="flex animate-marquee whitespace-nowrap">
                    <span className="text-sm font-medium mr-8">🚨 New water contamination detected in Bibwewadi area</span>
                    <span className="text-sm font-medium mr-8">📊 15 new patient complaints received today</span>
                    <span className="text-sm font-medium mr-8">✅ Zone A-3 health survey completed successfully</span>
                    <span className="text-sm font-medium mr-8">⚠️ High priority alert: Swargate water quality critical</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 text-xs flex-shrink-0">
                <span className="hidden sm:inline">Last updated: {new Date().toLocaleTimeString()}</span>
                <span className="sm:hidden">{new Date().toLocaleTimeString()}</span>
                <button 
                  onClick={() => setIsNotificationBarVisible(false)} 
                  className="hover:bg-white/20 px-2 py-1 rounded transition-colors"
                  aria-label="Close notifications"
                >
                  ✕
                </button>
              </div>  
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;