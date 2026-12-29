import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllUsers, fetchAllProjects, fetchAdminStats, fetchAdminLogs, fetchGlobalSettings, updateUserRoleThunk, updateGlobalSettingsThunk, updateSettingLocally } from '../../store/slices/adminSlice';
import MainLayout from '../../layouts/MainLayout';
import { Search, Loader2 } from 'lucide-react';
import MetricStrip from '../../components/MetricStrip';
import Avatar, { AvatarStack } from '../../components/ui/Avatar';
import Toggle from '../../components/ui/Toggle';
import { getProjectStatus } from '../../utils/stages';

const LOG_MARKS = { Success: 'bg-lagoon', Warning: 'bg-marigold' };

const SYSTEM_SETTINGS = [
  { key: 'maintenanceMode', label: 'Maintenance mode', desc: 'Only admins can use Trackly' },
  { key: 'allowNewRegistrations', label: 'New registrations', desc: 'Anyone can create an account' },
  { key: 'requireEmailVerification', label: 'Email verification', desc: 'People confirm their email address first' },
];

const TH = 'px-6 py-3 text-sm font-normal text-ink-3';

const AdminPanel = () => {
  const dispatch = useDispatch();
  const { users, projects, logs, settings, stats, saving } = useSelector((state) => state.admin);
  const [activeTab, setActiveTab] = useState('Users');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchAllUsers());
    dispatch(fetchAllProjects());
    dispatch(fetchAdminStats());
    dispatch(fetchAdminLogs());
    dispatch(fetchGlobalSettings());
  }, [dispatch]);

  const handleRoleChange = (userId, newRole) => {
    dispatch(updateUserRoleThunk({ userId, role: newRole }));
  };

  const handleSettingToggle = (key) => {
    const updated = { [key]: !settings[key] };
    dispatch(updateSettingLocally(updated));
    dispatch(updateGlobalSettingsThunk({ ...settings, ...updated }));
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLogs = (logs || []).filter(log =>
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.user.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="p-8 space-y-6 animate-rise">
        <h1 className="mb-8 text-3xl font-medium text-ink">Admin panel</h1>

        <MetricStrip
          metrics={[
            { label: 'Users', value: stats.totalUsers },
            { label: 'Projects', value: stats.totalProjects },
            { label: 'Active projects', value: stats.activeProjects },
            { label: 'Tasks', value: stats.totalTasks },
          ]}
        />

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          {/* Tab bar + search */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line px-6">
            <div className="flex gap-6">
              {['Users', 'Projects', 'Logs', 'Settings'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  className={`-mb-px h-16 border-b-2 text-sm font-medium transition-colors ${activeTab === tab ? 'border-lagoon text-ink' : 'border-transparent text-ink-3 hover:text-ink'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            {activeTab !== 'Settings' && (
              <div className="relative my-3 w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" size={16} />
                <input
                  type="text"
                  aria-label={`Search ${activeTab.toLowerCase()}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeTab.toLowerCase()}`}
                  className="field pl-9"
                />
              </div>
            )}
          </div>

          <div className="min-h-[400px] overflow-x-auto">
            {activeTab === 'Users' ? (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className={TH}>User</th>
                    <th className={TH}>Role</th>
                    <th className={TH}>Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredUsers.map(user => (
                    <tr key={user._id} className="transition-colors hover:bg-raised">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.username} src={user.avatar} />
                          <div>
                            <p className="font-medium text-ink">{user.username}</p>
                            <p className="text-ink-3">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <select
                          aria-label={`Role of ${user.username}`}
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          className="field h-9 w-32"
                        >
                          <option>Admin</option>
                          <option>Member</option>
                        </select>
                      </td>
                      <td className="px-6 py-3 text-ink-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              /* Projects Tab */
            ) : activeTab === 'Projects' ? (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className={TH}>Project</th>
                    <th className={TH}>Owner</th>
                    <th className={TH}>Members</th>
                    <th className={TH}>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredProjects.map(project => {
                    const status = getProjectStatus(project.status);
                    return (
                      <tr key={project._id} className="transition-colors hover:bg-raised">
                        <td className="px-6 py-4 font-medium text-ink">{project.name}</td>
                        <td className="px-6 py-4 text-ink-2">{project.owner?.username}</td>
                        <td className="px-6 py-4"><AvatarStack people={project.members} max={3} size="sm" /></td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-2 text-ink-2">
                            <span className={`h-2 w-2 rounded-full ${status.mark}`} />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              /* Logs Tab */
            ) : activeTab === 'Logs' ? (
              filteredLogs.length > 0 ? (
                <ul className="divide-y divide-line text-sm">
                  {filteredLogs.map(log => (
                    <li key={log.id} className="flex items-center justify-between gap-6 px-6 py-4">
                      <div>
                        <p className="font-medium text-ink">{log.action}</p>
                        <p className="mt-0.5 text-ink-3">{log.user}, {new Date(log.timestamp).toLocaleString()}</p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-ink-2">
                        <span className={`h-2 w-2 rounded-full ${LOG_MARKS[log.status] || 'bg-garnet'}`} />
                        {log.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-20 text-center text-sm text-ink-3">No logs found</p>
              )

              /* Settings Tab */
            ) : (
              <div className="max-w-2xl px-6 py-6">
                <p className="mb-4 flex h-5 items-center gap-2 text-sm text-ink-3">
                  {saving ? <><Loader2 size={14} className="animate-spin" /> Saving</> : 'Changes save as you make them'}
                </p>
                <ul className="divide-y divide-line">
                  {SYSTEM_SETTINGS.map((s) => (
                    <li key={s.key} className="flex items-center justify-between gap-6 py-4">
                      <div>
                        <h2 className="text-sm font-medium text-ink">{s.label}</h2>
                        <p className="mt-0.5 text-sm text-ink-3">{s.desc}</p>
                      </div>
                      <Toggle label={s.label} checked={settings[s.key]} onChange={() => handleSettingToggle(s.key)} />
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-6 py-4">
                    <div>
                      <h2 className="text-sm font-medium text-ink">Projects per user</h2>
                      <p className="mt-0.5 text-sm text-ink-3">The most projects one person can own</p>
                    </div>
                    <span className="text-sm font-medium text-ink">{settings.maxProjectsPerUser}</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminPanel;
