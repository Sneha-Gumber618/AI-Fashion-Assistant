import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, MapPin, Save, PackageCheck, Heart, Sparkles } from 'lucide-react';

export default function Profile() {
  const { currentUser, isAuthenticated, isGuest, updateProfile } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isGuest || !isAuthenticated) {
      showToast('Please sign in with a registered account to manage your profile.', 'info');
      navigate('/login', { state: { from: '/profile' } });
    }
  }, [isGuest, isAuthenticated, navigate, showToast]);

  useEffect(() => {
    if (currentUser && !isGuest) {
      setName(currentUser.name || '');
      setAddress({
        street: currentUser.address?.street || '',
        city: currentUser.address?.city || '',
        state: currentUser.address?.state || '',
        pincode: currentUser.address?.pincode || '',
      });
    }
  }, [currentUser, isGuest]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your full name.', 'warning');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        address: {
          street: address.street.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.trim(),
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="pb-4 border-b border-mocha-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blush-700 font-bold block mb-1">
            Atelier Membership
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-mocha-950 tracking-tight">
            My Profile &amp; Saved Address
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-mocha-200 text-mocha-800 hover:border-blush-400 hover:text-blush-700 text-xs font-mono uppercase tracking-wider transition-colors"
          >
            <PackageCheck className="w-3.5 h-3.5" /> My Orders
          </Link>
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-mocha-200 text-mocha-800 hover:border-blush-400 hover:text-blush-700 text-xs font-mono uppercase tracking-wider transition-colors"
          >
            <Heart className="w-3.5 h-3.5" /> Wishlist
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Member Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-mocha-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-mocha-900 to-blush-500 text-[#FAF7F2] font-serif font-bold text-2xl flex items-center justify-center shadow-sm shrink-0">
              {(currentUser.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-blush-700 font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {currentUser.role || 'Customer'}
              </p>
              <h2 className="font-serif text-xl text-mocha-950 truncate">{currentUser.name}</h2>
              <p className="text-xs text-mocha-500 truncate">{currentUser.email}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-mocha-100 text-xs text-mocha-600 space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-mocha-400 font-bold">
              Default Delivery Destination
            </p>
            {address.street || address.city ? (
              <p className="text-mocha-800 leading-relaxed">
                {[address.street, address.city, address.state, address.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            ) : (
              <p className="text-mocha-400 italic">No saved address yet. Add one on the right for faster checkout.</p>
            )}
          </div>
        </div>

        {/* Profile Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white rounded-3xl border border-mocha-200 p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="space-y-4">
            <h3 className="font-serif text-xl text-mocha-950 pb-2 border-b border-mocha-100 flex items-center gap-2">
              <User className="w-4 h-4 text-blush-600" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full p-3 rounded-2xl border border-mocha-200 focus:outline-none focus:border-blush-500 bg-[#FAF7F2]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  Email Address
                </label>
                <div className="flex items-center gap-2 w-full p-3 rounded-2xl border border-mocha-200 bg-mocha-50 text-mocha-600">
                  <Mail className="w-3.5 h-3.5 text-mocha-400 shrink-0" />
                  <span className="truncate">{currentUser.email}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-xl text-mocha-950 pb-2 border-b border-mocha-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blush-600" /> Saved Shipping Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  Street Address / Apartment
                </label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress((prev) => ({ ...prev, street: e.target.value }))}
                  placeholder="Flat 4B, Heritage Crest Boulevard"
                  className="w-full p-3 rounded-2xl border border-mocha-200 focus:outline-none focus:border-blush-500 bg-[#FAF7F2]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  City
                </label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress((prev) => ({ ...prev, city: e.target.value }))}
                  placeholder="Bengaluru"
                  className="w-full p-3 rounded-2xl border border-mocha-200 focus:outline-none focus:border-blush-500 bg-[#FAF7F2]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  State
                </label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => setAddress((prev) => ({ ...prev, state: e.target.value }))}
                  placeholder="Karnataka"
                  className="w-full p-3 rounded-2xl border border-mocha-200 focus:outline-none focus:border-blush-500 bg-[#FAF7F2]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase tracking-wider text-mocha-600 mb-1 font-bold">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={address.pincode}
                  onChange={(e) => setAddress((prev) => ({ ...prev, pincode: e.target.value }))}
                  placeholder="560100"
                  className="w-full p-3 rounded-2xl border border-mocha-200 focus:outline-none focus:border-blush-500 bg-[#FAF7F2] font-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-mocha-900 hover:bg-blush-600 disabled:opacity-50 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider shadow-md transition-all inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
