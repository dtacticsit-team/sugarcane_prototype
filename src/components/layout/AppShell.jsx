import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ToastContainer } from '../ui/ToastContainer';

export function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-panel">
        <Topbar />
        <main className="content-area">{children}</main>
      </div>
      <ConfirmDialog />
      <ToastContainer />
    </div>
  );
}
