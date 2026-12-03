import React from 'react';
import {
  LayoutDashboard,
  Sprout,
  ClipboardCheck,
  Truck,
  Factory,
  IndianRupee,
  BarChart3,
  ShieldCheck,
  ChevronRight,
  RotateCcw,
  X,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { findNavItem } from '../../config/navigation';
import { t } from '../../config/i18n';

const GROUP_ICONS = {
  LayoutDashboard,
  Sprout,
  ClipboardCheck,
  Truck,
  Factory,
  IndianRupee,
  BarChart3,
  ShieldCheck,
};

export function Sidebar() {
  const {
    organization,
    visibleNavGroups,
    activePage,
    navigateTo,
    expandedGroups,
    toggleGroup,
    dashboardMetrics,
    activeRole,
    lang,
    mobileMenuOpen,
    setMobileMenuOpen,
    setConfirmState,
    resetPrototypeState,
  } = usePrototype();

  const currentGroupId = findNavItem(activePage).group.id;

  const handleReset = () => {
    setConfirmState({
      kicker: 'PROTOTYPE RESET',
      title: 'Restore initial JSON sample data?',
      message:
        'All in-memory prototype edits (targets, notifications, and activity updates) will be restored to the initial Phase 1 seed values.',
      confirmLabel: 'Reset State',
      onConfirm: resetPrototypeState,
    });
  };

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand-row">
            <div className="brand-mark">
              <Sprout size={20} />
            </div>
            <div className="brand-copy">
              <b>CANE360</b>
              <span>HARVEST & MILL ERP</span>
            </div>
            <button
              type="button"
              className="icon-btn mobile-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          <div className="org-card">
            <div className="org-logo">PM</div>
            <div className="org-meta">
              <b>{organization.name}</b>
              <span>{organization.subtitle}</span>
            </div>
          </div>
        </div>

        <div className="sidebar-nav-scroll">
          <div className="nav-section-caption">{t('workspace', lang)}</div>
          {visibleNavGroups.map((group) => {
            const Icon = GROUP_ICONS[group.icon] || LayoutDashboard;
            const isExpanded = Boolean(expandedGroups[group.id]);
            const isCurrentGroup = currentGroupId === group.id;

            return (
              <div className="nav-group" key={group.id}>
                <button
                  type="button"
                  className={`nav-group-btn ${isCurrentGroup ? 'active-group' : ''}`}
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isExpanded}
                >
                  <Icon size={16} />
                  <span className="nav-group-label">{lang === 'kn' ? group.labelKn : group.label}</span>
                  <ChevronRight
                    size={14}
                    className={`nav-group-chevron ${isExpanded ? 'open' : ''}`}
                  />
                </button>

                {isExpanded && (
                  <div className="nav-sublist">
                    {group.items.map((item) => {
                      const badgeCount = item.badgeKey ? dashboardMetrics[item.badgeKey] : 0;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`nav-subitem ${activePage === item.id ? 'active' : ''}`}
                          onClick={() => navigateTo(item.id)}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {lang === 'kn' ? item.labelKn : item.label}
                          </span>
                          {badgeCount > 0 && <span className="nav-badge">{badgeCount}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <div className="integrity-card">
            <ShieldCheck size={16} />
            <div>
              <b>Seniority & Maturity Guard</b>
              <span>Original seniority preserved; exceptions audited.</span>
            </div>
          </div>

          <div className="side-user">
            <div className="avatar-circle">{activeRole.shortLabel}</div>
            <div className="side-user-meta">
              <b>{activeRole.actorName}</b>
              <span>{activeRole.label}</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              title="Reset in-memory demo state"
              onClick={handleReset}
              aria-label="Reset prototype state"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
