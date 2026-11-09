import { FirstAidKit, Headset, Hospital, ShieldCheck, Stethoscope, User, UserPlus, UsersThree, type Icon } from '@phosphor-icons/react';
import { KPI } from '../../components/widgets/KPI';
import { cn } from '../../lib/utils';
import type { TileTone } from '../../components/ui/tile';
import { Chip, Panel, Row } from '../../components/ui/list';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { PageHeader } from '../../components/layout/CommandShell';
import { Button } from '../../components/ui/button';
import { Input, SearchPill } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { pushToast } from '../../components/toast/toast';
import { useSession } from '../../store';
import { RESPONDER_ROLES, STAFF_ROLES, roleLabel } from '../../lib/roles';

interface AdminUser {
  _id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  hospital?: { _id: string; name: string };
  suspendedAt?: string;
}

const ROLE_TILE: Record<string, [Icon, TileTone]> = {
  eso: [Headset, 'teal'],
  admin: [ShieldCheck, 'deep'],
  hospital: [Hospital, 'teal'],
  doctor: [Stethoscope, 'blue'],
  nurse: [FirstAidKit, 'blue'],
  student_responder: [FirstAidKit, 'amber'],
  citizen: [User, 'slate'],
};

type Group = 'staff' | 'responders' | 'citizens';
const GROUPS: [Group, string][] = [['staff', 'Staff'], ['responders', 'Responders'], ['citizens', 'Citizens']];
// Console accounts an administrator can make (the API refuses any other role).
const STAFF_KINDS: [string, string][] = [['eso', 'Operator'], ['admin', 'Administrator'], ['hospital', 'Hospital staff']];
const SELECT = 'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';

export const Users = () => {
  const me = useSession().user;
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [staffRole, setStaffRole] = useState('eso');
  const [hospitalId, setHospitalId] = useState('');
  const [hospitals, setHospitals] = useState<{ id: string; name: string; address?: string }[]>([]);
  const [creating, setCreating] = useState(false);
  const [group, setGroup] = useState<Group>('staff');
  const [query, setQuery] = useState('');
  const [showNew, setShowNew] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get<AdminUser[]>('/admin/users');
      setUsers(data);
    } catch (e: any) {
      pushToast({ tone: 'error', title: 'Load failed', body: e.response?.data?.error ?? 'Could not load users' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);
  // Hospitals for the hospital-staff picker, loaded the first time the form opens.
  useEffect(() => {
    if (showNew && !hospitals.length) api.get('/emergencies/hospitals').then(r => setHospitals(r.data)).catch(() => {});
  }, [showNew, hospitals.length]);

  const createStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/admin/staff', { email, password, firstName, lastName, role: staffRole, ...(staffRole === 'hospital' ? { hospitalId } : {}) });
      pushToast({ tone: 'success', title: 'Account created', body: `${roleLabel(staffRole)} · ${email}` });
      setEmail(''); setPassword(''); setFirstName(''); setLastName(''); setHospitalId(''); setShowNew(false); setGroup('staff');
      await load();
    } catch (err: any) {
      pushToast({ tone: 'error', title: 'Create failed', body: err.response?.data?.error ?? 'Could not create the account' });
    } finally {
      setCreating(false);
    }
  };

  const groupOf = (role: string): Group => (STAFF_ROLES.includes(role) ? 'staff' : RESPONDER_ROLES.includes(role) ? 'responders' : 'citizens');
  const counts = { staff: 0, responders: 0, citizens: 0 } as Record<Group, number>;
  users.forEach(u => { counts[groupOf(u.role)]++; });
  const q = query.trim().toLowerCase();
  const shown = users.filter(u => groupOf(u.role) === group && (!q || `${u.name} ${u.email}`.toLowerCase().includes(q)));

  const remove = async (id: string) => {
    try {
      await api.delete(`/admin/users/${id}`);
      pushToast({ tone: 'success', title: 'User removed' });
      await load();
    } catch (err: any) {
      pushToast({ tone: 'error', title: 'Remove failed', body: err.response?.data?.error ?? 'Could not remove user' });
    }
  };

  return (
    <>
      <PageHeader icon={UsersThree} title="Users" subtitle="Everyone on Vitalis: staff, responders and the public. Click a person to see their record." actions={<Button onClick={() => setShowNew(v => !v)} className="h-12 px-5 font-semibold shadow-card"><UserPlus size={18} weight="bold" /> New staff account</Button>} />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-3 gap-4 stagger">
          <KPI icon={Headset} iconTone="deep" label="Staff (operators, administrators, hospitals)" value={counts.staff} />
          <KPI icon={FirstAidKit} iconTone="teal" label="Responders (clinicians and certified)" value={counts.responders} />
          <KPI icon={User} iconTone="mint" label="Citizens" value={counts.citizens} />
        </div>
        {showNew && (
        <Panel title="New staff account" aside={<button onClick={() => setShowNew(false)} className="text-sm text-muted-foreground hover:text-foreground">Close</button>}>
          <div className="p-5">
            <form onSubmit={createStaff} className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="kind">Account</Label>
                <select id="kind" value={staffRole} onChange={e => setStaffRole(e.target.value)} className={SELECT}>
                  {STAFF_KINDS.map(([role, label]) => <option key={role} value={role}>{label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                {staffRole === 'hospital' ? <>
                  <Label htmlFor="hosp">Hospital</Label>
                  <select id="hosp" value={hospitalId} onChange={e => setHospitalId(e.target.value)} required className={SELECT}>
                    <option value="" disabled>{hospitals.length ? 'Choose the hospital' : 'Loading hospitals…'}</option>
                    {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}{h.address ? ` · ${h.address}` : ''}</option>)}
                  </select>
                </> : (
                  <p className="pt-6 text-[13px] text-muted-foreground">
                    {staffRole === 'admin' ? 'Manages people, doctor applications and reports.' : 'Runs live calls, defibrillators and drones.'}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fn">First name</Label>
                <Input id="fn" value={firstName} onChange={e => setFirstName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ln">Last name</Label>
                <Input id="ln" value={lastName} onChange={e => setLastName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="em">Email</Label>
                <Input id="em" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw">Password</Label>
                <Input id="pw" type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="col-span-2">
                <Button type="submit" loading={creating}>Create account</Button>
              </div>
            </form>
          </div>
        </Panel>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-full bg-card p-1 shadow-card" role="tablist">
            {GROUPS.map(([g, label]) => (
              <button key={g} role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
                className={cn('h-9 px-4 text-sm rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', group === g ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                {label} <span className="num opacity-70">{counts[g]}</span>
              </button>
            ))}
          </div>
          <SearchPill value={query} onChange={setQuery} placeholder="Search by name or email" label="Search users" className="ml-auto w-[min(340px,100%)]" />
        </div>
        <Panel>
          {loading && <p className="px-5 py-6 text-sm text-muted-foreground">Loading…</p>}
          {!loading && shown.length === 0 && <p className="px-5 py-10 text-center text-muted-foreground">{query ? `Nobody matches “${query}”.` : 'Nobody in this group yet.'}</p>}
          {shown.map(u => {
            const [icon, tone] = ROLE_TILE[u.role] ?? ROLE_TILE.citizen;
            return (
              <Row
                key={u._id}
                icon={icon}
                tone={tone}
                title={<Link to={`/command/admin/users/${u._id}`} className="hover:underline underline-offset-2">{u.name}</Link>}
                summary={u.hospital ? `${u.email} · ${u.hospital.name}` : u.email}
                right={<>
                  {u.suspendedAt && <Chip tone="sos">Suspended</Chip>}
                  <Chip tone={STAFF_ROLES.includes(u.role) ? 'teal' : 'muted'}>{roleLabel(u.role)}</Chip>
                  <Link to={`/command/admin/users/${u._id}`}><Button variant="outline" size="sm">View</Button></Link>
                  {u._id !== me?.id ? <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => remove(u._id)}>Remove</Button> : null}
                </>}
              />
            );
          })}
        </Panel>
      </div>
    </>
  );
};
