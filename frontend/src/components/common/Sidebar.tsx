import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Boxes,
  Tags,
  Users,
  Repeat,
  CalendarCheck,
  RotateCcw,
  DollarSign,
  FileSpreadsheet,
  Settings,
  BookmarkCheck,
  History,
  UserCheck,
  Library,
  X,
  Layers,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isAdmin, isLibrarian, isMember } = useAuth();

  const adminNav = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Books & Resources', path: '/admin/books', icon: BookOpen },
    { name: 'Resource Inventory', path: '/admin/inventory', icon: Boxes },
    { name: 'Categories', path: '/admin/categories', icon: Tags },
    { name: 'Authors & Publishers', path: '/admin/authors', icon: Library },
    { name: 'Member Management', path: '/admin/members', icon: Users },
    { name: 'Issue & Returns', path: '/circulation', icon: Repeat },
    { name: 'Reservations Queue', path: '/admin/reservations', icon: CalendarCheck },
    { name: 'Renewal Requests', path: '/admin/renewals', icon: RotateCcw },
    { name: 'Fines & Payments', path: '/admin/fines', icon: DollarSign },
    { name: 'Reports & Export', path: '/admin/reports', icon: FileSpreadsheet },
    { name: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  const librarianNav = [
    { name: 'Dashboard', path: '/librarian', icon: LayoutDashboard },
    { name: 'Circulation Desk', path: '/circulation', icon: Repeat },
    { name: 'Books & Resources', path: '/admin/books', icon: BookOpen },
    { name: 'Resource Inventory', path: '/admin/inventory', icon: Boxes },
    { name: 'Members Directory', path: '/admin/members', icon: Users },
    { name: 'Reservations', path: '/admin/reservations', icon: CalendarCheck },
    { name: 'Renewals', path: '/admin/renewals', icon: RotateCcw },
    { name: 'Fines & Receipts', path: '/admin/fines', icon: DollarSign },
    { name: 'Reports', path: '/admin/reports', icon: FileSpreadsheet },
  ];

  const studentNav = [
    { name: 'Dashboard', path: '/member', icon: LayoutDashboard },
    { name: 'Browse Catalog', path: '/catalog', icon: BookOpen },
    { name: 'My Borrowed Books', path: '/member/borrowed', icon: BookmarkCheck },
    { name: 'My Reservations', path: '/member/reservations', icon: CalendarCheck },
    { name: 'My Fines', path: '/member/fines', icon: DollarSign },
    { name: 'Borrowing History', path: '/member/history', icon: History },
    { name: 'My Profile', path: '/profile', icon: UserCheck },
  ];

  const navItems = isAdmin ? adminNav : isLibrarian ? librarianNav : studentNav;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between h-16 px-6 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white tracking-tight leading-tight block">
                Digital Library
              </span>
              <span className="text-[10px] block font-bold text-teal-400 uppercase tracking-wider -mt-0.5">
                &amp; Resource Portal
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-6 py-3 border-b border-slate-800/60 bg-slate-900/50 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Portal View</span>
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-teal-950 text-teal-300 border border-teal-800">
            {isAdmin ? 'ADMIN' : isLibrarian ? 'LIBRARIAN' : 'STUDENT'}
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              end={item.path === '/admin' || item.path === '/librarian' || item.path === '/member'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                }`
              }
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-400 font-mono">
          Spring Boot + React v2.0
        </div>
      </aside>
    </>
  );
};
