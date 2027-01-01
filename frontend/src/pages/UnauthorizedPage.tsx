import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 p-8 text-center shadow-xl shadow-slate-100">
        <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mx-auto mb-6">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <span className="font-mono text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
          403 - Access Denied
        </span>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight mt-4">
          Restricted Archives
        </h1>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          You do not have the required administrative or librarian authorization to view this section.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-teal-600/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Safe Grounds
          </Link>
        </div>
      </div>
    </div>
  );
};
