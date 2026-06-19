import React, { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Login } from "@/app/pages/Login";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { ErrorBoundary } from "@/shared/components/common/ErrorBoundary";
import { PageErrorBoundary } from "@/shared/components/common/PageErrorBoundary";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { BootstrapProvider } from "@/shared/contexts/BootstrapContext";
import { DataProvider } from "@/shared/contexts/DataContext";
import { DeleteConfirmationProvider } from "@/shared/contexts/DeleteConfirmationContext";
import { TableSkeleton } from "@/shared/components/ui/table-skeleton";

// Lazy load components for better performance
const Dashboard = lazy(() => import("@/app/pages/Dashboard").then(m => ({ default: m.Dashboard })));
const Projects = lazy(() => import("@/app/pages/Projects").then(m => ({ default: m.Projects })));
const ProjectDetail = lazy(() => import("@/app/pages/ProjectDetail").then(m => ({ default: m.ProjectDetail })));
const Subcontractors = lazy(() => import("@/app/pages/Subcontractors").then(m => ({ default: m.Subcontractors })));
const SubcontractorDetail = lazy(() => import("@/app/pages/SubcontractorDetail").then(m => ({ default: m.SubcontractorDetail })));
const Trades = lazy(() => import("@/app/pages/Trades").then(m => ({ default: m.Trades })));
const TradeDetail = lazy(() => import("@/app/pages/TradeDetail").then(m => ({ default: m.TradeDetail })));
const Responsibilities = lazy(() => import("@/app/pages/Responsibilities").then(m => ({ default: m.Responsibilities })));
const ResponsibilityDetail = lazy(() => import("@/app/pages/ResponsibilityDetail").then(m => ({ default: m.ResponsibilityDetail })));
const Subcontracts = lazy(() => import("@/app/pages/Subcontracts").then(m => ({ default: m.Subcontracts })));
const SubcontractDetail = lazy(() => import("@/app/pages/SubcontractDetail").then(m => ({ default: m.SubcontractDetail })));
const Report = lazy(() => import("@/app/pages/Report").then(m => ({ default: m.Report })));
const FilteredSubcontracts = lazy(() => import("@/app/pages/FilteredSubcontracts").then(m => ({ default: m.FilteredSubcontracts })));
const Users = lazy(() => import("@/app/pages/Users").then(m => ({ default: m.Users })));
const UserDetail = lazy(() => import("@/app/pages/UserDetail").then(m => ({ default: m.UserDetail })));
const Profile = lazy(() => import("@/app/pages/Profile").then(m => ({ default: m.Profile })));
const ProfileSettings = lazy(() => import("@/app/pages/ProfileSettings").then(m => ({ default: m.ProfileSettings })));
const Alerts = lazy(() => import("@/app/pages/Alerts"));

// Loading fallback component
const PageLoading = () => <div className="p-6"><TableSkeleton columns={5} rows={3} /></div>;

const DataRoute = ({ children }: { children: React.ReactNode }) => (
  <BootstrapProvider>
    <DataProvider>{children}</DataProvider>
  </BootstrapProvider>
);

function App() {
  return (
    <ErrorBoundary>
      <Routes>
          <Route path="/login" element={
            <PageErrorBoundary pageName="Login">
              <Login />
            </PageErrorBoundary>
          } />
        <Route
          path="/"
          element={
            <AuthGuard>
              <DeleteConfirmationProvider>
                <DashboardLayout />
              </DeleteConfirmationProvider>
            </AuthGuard>
          }
        >
          <Route index element={
            <PageErrorBoundary>
              <Suspense fallback={<PageLoading />}>
                <Dashboard />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="dashboard" element={
            <PageErrorBoundary>
              <Suspense fallback={<PageLoading />}>
                <Dashboard />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="projects" element={
            <PageErrorBoundary pageName="Projects">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><Projects /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="projects/:id" element={
            <PageErrorBoundary pageName="Project Detail">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><ProjectDetail /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="subcontractors" element={
            <PageErrorBoundary pageName="Subcontractors">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><Subcontractors /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="subcontractors/:id" element={
            <PageErrorBoundary pageName="Subcontractor Detail">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><SubcontractorDetail /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="trades" element={
            <PageErrorBoundary pageName="Trades">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><Trades /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="trades/:id" element={
            <PageErrorBoundary pageName="Trade Detail">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><TradeDetail /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="responsibilities" element={
            <PageErrorBoundary pageName="Responsibilities">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><Responsibilities /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="responsibilities/:id" element={
            <PageErrorBoundary pageName="Responsibility Detail">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><ResponsibilityDetail /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="subcontracts" element={
            <PageErrorBoundary pageName="Subcontracts">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><Subcontracts /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="subcontracts/:id" element={
            <PageErrorBoundary pageName="Subcontract Detail">
              <Suspense fallback={<PageLoading />}>
                <DataRoute><SubcontractDetail /></DataRoute>
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="subcontracts/filtered" element={
            <PageErrorBoundary pageName="Filtered Subcontracts">
              <Suspense fallback={<PageLoading />}>
                <FilteredSubcontracts />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="reports" element={
            <PageErrorBoundary pageName="Report">
              <Suspense fallback={<PageLoading />}>
                <Report />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="users" element={
            <PageErrorBoundary pageName="Users">
              <Suspense fallback={<PageLoading />}>
                <Users />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="users/:id" element={
            <PageErrorBoundary pageName="User Detail">
              <Suspense fallback={<PageLoading />}>
                <UserDetail />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="profile" element={
            <PageErrorBoundary pageName="Profile">
              <Suspense fallback={<PageLoading />}>
                <Profile />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="profile/settings" element={
            <PageErrorBoundary pageName="Profile Settings">
              <Suspense fallback={<PageLoading />}>
                <ProfileSettings />
              </Suspense>
            </PageErrorBoundary>
          } />
          <Route path="alerts" element={
            <PageErrorBoundary pageName="Alerts">
              <Suspense fallback={<PageLoading />}>
                <Alerts />
              </Suspense>
            </PageErrorBoundary>
          } />
          {/* <Route path="admin/activity-log" element={
            <PageErrorBoundary pageName="Activity Log">
              <Suspense fallback={<PageLoading />}>
                <ActivityLog />
              </Suspense>
            </PageErrorBoundary>
          } /> */}
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
