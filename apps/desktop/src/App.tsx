import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSession } from './store';
import { Login } from './features/auth/Login';
import { CommandShell } from './components/layout/CommandShell';
import { Toaster } from './components/ui/sonner';

// Each page loads on its first visit, so the console opens without every role's maps, charts and
// admin screens. CommandShell holds the Suspense around the page.
const page = (load: () => Promise<Record<string, any>>, name: string) => lazy(() => load().then(m => ({ default: m[name] })));
const LiveCalls = page(() => import('./features/live-calls/LiveCalls'), 'LiveCalls');
const Defibrillators = page(() => import('./features/equipment/Defibrillators'), 'Defibrillators');
const Drones = page(() => import('./features/equipment/Drones'), 'Drones');
const CallLog = page(() => import('./features/reports/CallLog'), 'CallLog');
const ReportsOverview = page(() => import('./features/reports/Overview'), 'ReportsOverview');
const Platform = page(() => import('./features/reports/Platform'), 'Platform');
const Users = page(() => import('./features/people/Users'), 'Users');
const UserDetail = page(() => import('./features/people/UserDetail'), 'UserDetail');
const DoctorApplications = page(() => import('./features/people/DoctorApplications'), 'DoctorApplications');
const Audit = page(() => import('./features/people/Audit'), 'Audit');
const FeedbackPage = page(() => import('./features/people/Feedback'), 'FeedbackPage');
const HospitalPage = page(() => import('./features/hospital/Hospital'), 'HospitalPage');
const Incoming = page(() => import('./features/hospital/Incoming'), 'Incoming');
const ClinicCalendar = page(() => import('./features/clinic/Calendar'), 'ClinicCalendar');
const ClinicSettings = page(() => import('./features/clinic/Settings'), 'ClinicSettings');

const Protected = ({ children }: { children: JSX.Element }) => {
  const t = useSession().accessToken;
  return t ? children : <Navigate to="/login" replace />;
};

// Staff console (operators, administrators, hospital staff); CommandShell shows each role its own
// sections. Marketing and certificate verification live on the public website.
export const App = () => (
  <>
    <Toaster position="top-center" />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/command" element={<Protected><CommandShell /></Protected>}>
        <Route index element={<LiveCalls />} />
        <Route path="aeds" element={<Defibrillators />} />
        <Route path="drones" element={<Drones />} />
        <Route path="ledger" element={<CallLog />} />
        <Route path="analytics" element={<ReportsOverview />} />
        <Route path="platform" element={<Platform />} />
        <Route path="admin/users" element={<Users />} />
        <Route path="admin/users/:id" element={<UserDetail />} />
        <Route path="admin/doctor-applications" element={<DoctorApplications />} />
        <Route path="admin/audit" element={<Audit />} />
        <Route path="admin/feedback" element={<FeedbackPage />} />
        <Route path="hospital" element={<HospitalPage />} />
        <Route path="hospital/incoming" element={<Incoming />} />
        <Route path="clinic" element={<ClinicCalendar />} />
        <Route path="clinic/settings" element={<ClinicSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/command" replace />} />
    </Routes>
  </>
);
