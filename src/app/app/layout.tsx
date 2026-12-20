'use client';

import * as React from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { MeridianLoader } from '@/components/LoadingScreen';
import { WorkspaceProvider, useWorkspace } from '@/context/WorkspaceContext';
import { SandboxStateToggle } from '@/components/SandboxStateToggle';

function DashboardBootstrapGate({ children }: { children: React.ReactNode }) {
  const { loading, error, projects, refreshProjects, refreshMetrics } = useWorkspace();
  const [hasBootstrapped, setHasBootstrapped] = React.useState(false);

  React.useEffect(() => {
    if (!loading && !error) {
      setHasBootstrapped(true);
    }
  }, [loading, error]);

  const handleRetry = React.useCallback(() => {
    void Promise.all([refreshProjects(), refreshMetrics()]);
  }, [refreshProjects, refreshMetrics]);

  if (!hasBootstrapped && error && projects.length === 0) {
    return (
      <MeridianLoader
        variant="contained"
        error={error}
        onRetry={handleRetry}
      />
    );
  }

  if (!hasBootstrapped && loading && projects.length === 0) {
    return (
      <MeridianLoader
        variant="contained"
        status="Initializing workspace telemetry..."
        delayMs={120}
      />
    );
  }

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <WorkspaceProvider>
      <div className="h-screen h-[100dvh] bg-canvas text-text-primary flex flex-col font-sans overflow-hidden">
        {/* Top Bar with Breadcrumbs & Workspace Switcher */}
        <div className="shrink-0 z-30">
          <Header />
        </div>

        {/* Body Layout: Fixed Left Sidebar + Scrollable Main Content */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          <Sidebar
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            serviceName="automation-api"
            environment="production"
          />

          {/* Scrollable Work Area */}
          <main className="flex-1 overflow-y-auto min-w-0 p-4 sm:p-6 lg:p-8 bg-canvas">
            <div className="max-w-[1240px] mx-auto">
              <DashboardBootstrapGate>{children}</DashboardBootstrapGate>
            </div>
          </main>
        </div>
        <SandboxStateToggle />
      </div>
    </WorkspaceProvider>
  );
}
