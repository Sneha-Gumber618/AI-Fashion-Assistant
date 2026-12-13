import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6 animate-fade-in">
      <div className="text-8xl font-serif font-light text-blush-400/60 select-none">
        404
      </div>
      <div>
        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-blush-700 font-bold block mb-1">
          Atelier Concierge
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-mocha-950 tracking-tight">
          Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-mocha-600 mt-2 max-w-sm mx-auto font-sans">
          The page or product link you followed does not seem to exist or may have moved.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 justify-center pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-mocha-900 hover:bg-blush-600 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider shadow-md transition-all"
        >
          <Home className="w-4 h-4" /> Go to Homepage
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-mocha-300 hover:border-blush-400 text-mocha-800 font-semibold text-xs uppercase tracking-wider transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Browse Catalog
        </Link>
      </div>
    </div>
  );
}
