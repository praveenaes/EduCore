import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { setOrganization } from '../../app/slices/organizationSlice';
import { getOrganizationSettingsApi } from '../../api/settingsApi';
import { Menu, MessageSquare, Sun, Moon } from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { isDark, toggleTheme } = useTheme();
  const unreadCountsByGroup = useAppSelector((state) => state.chat.unreadCountsByGroup);

  const unreadEntries = Object.values(unreadCountsByGroup).filter((count) => count > 0);
  const totalUnreadChatCount = unreadEntries.reduce((sum, count) => sum + count, 0);
  const unreadGroupCount = unreadEntries.length;

  const org = useAppSelector((state) => state.organization.organization);
  const displayName = org?.name || 'EduCore';
  const logoUrl = org?.logoPath || null;

  useEffect(() => {
    if (!org || !org.logoPath) {
      getOrganizationSettingsApi()
        .then((response) => {
          const orgData = (response.data as any)?._props || response.data;
          dispatch(setOrganization(orgData));
        })
        .catch((err) => {
          console.error("Failed to load organization settings in header:", err);
        });
    }
  }, [org, dispatch]);

  const getRoleAccent = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return {
          border: 'border-l-rose-500',
          badge: 'bg-rose-50 text-rose-700 border-rose-200',
        };
      case 'teacher':
        return {
          border: 'border-l-emerald-500',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'student':
        return {
          border: 'border-l-amber-500',
          badge: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      default:
        return {
          border: 'border-l-neutral-400',
          badge: 'bg-neutral-100 text-neutral-700 border-neutral-200',
        };
    }
  };


  return (
    <header className="sticky top-0 z-35 flex h-16 w-full items-center justify-between border-b border-neutral-200/60 bg-white/95 px-4 shadow-sm backdrop-blur-xs sm:px-6">
      {/* Left section: Toggle + Org Logo + Name */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 md:hidden focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          aria-label="Toggle Sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${displayName} logo`}
              className="h-9 w-9 rounded-xl object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 font-bold text-white text-lg shadow-sm">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="hidden text-lg font-bold text-neutral-800 tracking-tight sm:block">
            {displayName}
          </span>
        </div>
      </div>

      {/* Right section: User Profile Info */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
        </button>
        {user && (
          <Link
            to={`/${user.role.toLowerCase()}/chat`}
            className="relative rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors focus:outline-none"
            title={
              totalUnreadChatCount > 0
                ? `${totalUnreadChatCount} unread message${totalUnreadChatCount === 1 ? '' : 's'} in ${unreadGroupCount} chat${unreadGroupCount === 1 ? '' : 's'}`
                : 'Chat & AI Copilot'
            }
          >
            <MessageSquare className="h-5 w-5" />
            {totalUnreadChatCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-xs">
                {totalUnreadChatCount > 99 ? '99+' : totalUnreadChatCount}
              </span>
            )}
          </Link>
        )}
        {user && <NotificationDropdown />}
        {user && (() => {
          const roleAccent = getRoleAccent(user.role);
          const username = user.email.split('@')[0];
          return (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block h-6 w-px bg-neutral-200/80 dark:bg-neutral-700" />
              <Link
                to={`/${user.role.toLowerCase()}/settings`}
                className="group flex items-center gap-2.5 rounded-lg border border-blue-200 bg-blue-50/90 px-2.5 py-1.5 shadow-xs hover:bg-blue-100/70 hover:border-blue-300 dark:border-blue-500/30 dark:bg-blue-500/15 dark:hover:bg-blue-500/25 dark:hover:border-blue-400/40 transition-all"
                title="Account Settings"
              >
                <div className="relative shrink-0">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-100 text-blue-700 text-xs font-bold overflow-hidden border border-blue-200">
                    {user.photo ? (
                      <img src={user.photo} alt={user.name || 'User'} className="h-full w-full object-cover" />
                    ) : (
                      <span>{(username?.charAt(0) || 'U').toUpperCase()}</span>
                    )}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-neutral-800">
                    {username}
                  </span>
                  <span
                    className={`mt-1 inline-flex w-fit items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleAccent.badge}`}
                  >
                    {user.role}
                  </span>
                </div>
              </Link>
            </div>
          );
        })()}
      </div>
    </header>
  );
};
export default Header;
