import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  ChevronRight,
  Search,
  Languages,
  Bell,
  UserCog,
  CheckCheck,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { ROLES } from '../../config/roles';
import { NAV_GROUPS, findNavItem } from '../../config/navigation';
import { t } from '../../config/i18n';

export function Topbar() {
  const {
    activePage,
    navigateTo,
    roleId,
    switchRole,
    activeRole,
    lang,
    setLang,
    globalSearch,
    setGlobalSearch,
    setMobileMenuOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    dashboardMetrics,
    queueSnapshot,
    divisions,
  } = usePrototype();

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef(null);
  const searchWrapRef = useRef(null);
  const notifWrapRef = useRef(null);

  const { group, item } = findNavItem(activePage);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    for (const grp of NAV_GROUPS) {
      if (!activeRole.allowedGroups.includes(grp.id)) continue;
      for (const navItem of grp.items) {
        if (`${navItem.label} ${grp.label}`.toLowerCase().includes(q)) {
          results.push({
            id: `nav-${navItem.id}`,
            title: navItem.label,
            sub: `${grp.label} · Phase ${navItem.phase}`,
            action: () => {
              navigateTo(navItem.id);
              setGlobalSearch('');
              setSearchFocused(false);
            },
          });
        }
      }
    }

    for (const row of queueSnapshot) {
      if (`${row.farmerName} ${row.village} ${row.fieldCode} ${row.id}`.toLowerCase().includes(q)) {
        results.push({
          id: `q-${row.id}`,
          title: `${row.farmerName} (${row.village})`,
          sub: `${row.fieldCode} · Rank #${row.seniorityRank} · ${row.scheduleStatus}`,
          action: () => {
            navigateTo('overview.dashboard');
            setSearchFocused(false);
          },
        });
      }
    }

    for (const div of divisions) {
      if (`${div.name} ${div.incharge}`.toLowerCase().includes(q)) {
        results.push({
          id: `div-${div.id}`,
          title: div.name,
          sub: `Incharge: ${div.incharge} · ${div.villages} villages`,
          action: () => {
            navigateTo('overview.dashboard');
            setSearchFocused(false);
          },
        });
      }
    }

    return results.slice(0, 8);
  }, [activeRole.allowedGroups, divisions, globalSearch, navigateTo, queueSnapshot, setGlobalSearch]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn hamburger-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span>CANE360</span>
          <ChevronRight size={13} />
          <span>{lang === 'kn' ? group.labelKn : group.label}</span>
          <ChevronRight size={13} />
          <strong>{lang === 'kn' ? item.labelKn : item.label}</strong>
        </nav>
      </div>

      <div className="topbar-actions">
        <div className="global-search-wrap" ref={searchWrapRef}>
          <div className="global-search">
            <Search size={14} />
            <input
              ref={searchInputRef}
              type="text"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={t('searchPlaceholder', lang)}
              aria-label="Global search"
            />
            <kbd>Ctrl K</kbd>
          </div>

          {searchFocused && globalSearch.trim() && (
            <div className="search-dropdown">
              {searchResults.length === 0 ? (
                <div style={{ padding: '10px 12px', fontSize: 11, color: 'var(--text-muted)' }}>
                  No matching modules, farmers, or villages.
                </div>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    className="search-result-item"
                    onClick={res.action}
                  >
                    <div>
                      <b>{res.title}</b>
                      <span>{res.sub}</span>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--text-subtle)' }} />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="role-selector-pill" title="Simulated frontend role switcher (not production security)">
          <UserCog size={15} />
          <select
            aria-label="Simulated role selector"
            value={roleId}
            onChange={(e) => switchRole(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          <span className="sim-tag">{t('simulatedBadge', lang)}</span>
        </div>

        <button
          type="button"
          className="lang-switch"
          onClick={() => setLang(lang === 'en' ? 'kn' : 'en')}
          title="Toggle English / Kannada labels"
        >
          <Languages size={15} />
          <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
        </button>

        <div style={{ position: 'relative' }} ref={notifWrapRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {dashboardMetrics.unreadNotifications > 0 && <span className="bell-dot" />}
          </button>

          {notifOpen && (
            <div className="notif-popover">
              <div className="panel-head" style={{ padding: '11px 14px' }}>
                <div>
                  <h2 style={{ fontSize: 12.5 }}>Notifications</h2>
                  <p>{dashboardMetrics.unreadNotifications} unread demo alerts</p>
                </div>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => markAllNotificationsRead()}
                >
                  <CheckCheck size={13} /> Mark all
                </button>
              </div>
              <div className="activity-list">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="activity-row"
                    style={{
                      width: '100%',
                      border: 0,
                      background: n.unread ? '#f7fbf7' : 'transparent',
                      textAlign: 'left',
                    }}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.targetPage) navigateTo(n.targetPage);
                      setNotifOpen(false);
                    }}
                  >
                    <div className={`activity-icon ${n.unread ? 'amber' : ''}`}>
                      <Bell size={13} />
                    </div>
                    <div className="activity-copy">
                      <b>{n.title}</b>
                      <span>{n.time || new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border-light)', textAlign: 'center' }}>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    navigateTo('overview.notifications');
                    setNotifOpen(false);
                  }}
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
