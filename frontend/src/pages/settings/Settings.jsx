import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setTheme } from '../../store/slices/themeSlice';
import { updateProfile, changePassword, updateNotificationPreferencesThunk, clearError, uploadAvatarThunk } from '../../store/slices/authSlice';
import MainLayout from '../../layouts/MainLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { User, Lock, Bell, Palette, Check } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Field from '../../components/ui/Field';
import Toggle from '../../components/ui/Toggle';

const NOTIFICATION_OPTIONS = [
  { id: 'assignments', label: 'Assignments', desc: 'Someone assigns a task to you' },
  { id: 'comments', label: 'Comments', desc: 'Someone comments on a task assigned to you' },
  { id: 'statusChanges', label: 'Status changes', desc: 'A task moves to another stage' },
  { id: 'invites', label: 'Invitations', desc: 'You are added to a project' },
  { id: 'reminders', label: 'Deadlines', desc: 'A due date is coming up' },
];

// Each option previews its own theme, whichever one is active
const THEME_OPTIONS = [
  { id: 'light', label: 'Light', page: '#f5f6f6', card: '#ffffff', text: '#cdd4d6', rail: '#0b2f36' },
  { id: 'dark', label: 'Dark', page: '#121415', card: '#1a1d1e', text: '#3b4244', rail: '#0c1c20' },
];

const Section = ({ title, subtitle, children, actions }) => (
  <section className="animate-rise">
    <h2 className="text-xl font-medium text-ink">{title}</h2>
    <p className="mt-1 mb-8 text-sm text-ink-2">{subtitle}</p>
    {children}
    {actions && <div className="mt-8 flex justify-end gap-3 border-t border-line pt-6">{actions}</div>}
  </section>
);

const Settings = () => {
  const [activeTab, setActiveTab] = useState('Profile');
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);
  const currentTheme = useSelector((state) => state.theme.mode);
  const fileInputRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    bio: '',
    location: '',
    jobTitle: ''
  });

  // Security Form State
  const [securityData, setSecurityData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Notification Form State
  const [notificationPrefs, setNotificationPrefs] = useState({
    assignments: true,
    comments: true,
    statusChanges: true,
    invites: true,
    reminders: true
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || '',
        email: user.email || '',
        bio: user.bio || '',
        location: user.location || '',
        jobTitle: user.jobTitle || ''
      });
      if (user.notificationPreferences) {
        setNotificationPrefs(user.notificationPreferences);
      }
      // Sync avatar preview with server value
      if (user.avatar) setAvatarPreview(null); // actual image served from backend
    }
  }, [user]);

  useEffect(() => {
    if (error) {
      setMessage({ type: 'error', text: error });
      const timer = setTimeout(() => {
        dispatch(clearError());
        setMessage({ type: '', text: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSecurityChange = (e) => {
    const { name, value } = e.target;
    setSecurityData(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationToggle = (name) => {
    setNotificationPrefs(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const saveProfile = async () => {
    const resultAction = await dispatch(updateProfile(profileData));
    if (updateProfile.fulfilled.match(resultAction)) {
      setMessage({ type: 'success', text: 'Profile updated' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Local preview
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    // Upload
    setAvatarUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);
    const result = await dispatch(uploadAvatarThunk(formData));
    setAvatarUploading(false);
    if (uploadAvatarThunk.fulfilled.match(result)) {
      setMessage({ type: 'success', text: 'Photo updated' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } else {
      setMessage({ type: 'error', text: 'The photo was not uploaded' });
      setAvatarPreview(null);
    }
    // Reset file input so same file can be re-selected
    e.target.value = '';
  };

  const updatePassword = async () => {
    if (securityData.newPassword !== securityData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    const resultAction = await dispatch(changePassword({
      oldPassword: securityData.oldPassword,
      newPassword: securityData.newPassword
    }));
    if (changePassword.fulfilled.match(resultAction)) {
      setMessage({ type: 'success', text: 'Password updated' });
      setSecurityData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const saveNotificationPrefs = async () => {
    const response = await dispatch(updateNotificationPreferencesThunk(notificationPrefs));
    if (updateNotificationPreferencesThunk.fulfilled.match(response)) {
      setMessage({ type: 'success', text: 'Notifications updated' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const tabs = [
    { name: 'Profile', icon: User },
    { name: 'Security', icon: Lock },
    { name: 'Notifications', icon: Bell },
    { name: 'Appearance', icon: Palette },
  ];

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl p-8">
        <div className="mb-8 flex min-h-10 items-center justify-between gap-4">
          <h1 className="text-3xl font-medium text-ink">Settings</h1>
          {message.text && (
            <p role="status" className={`rounded-lg px-4 py-2 text-sm animate-rise ${message.type === 'success' ? 'bg-lagoon-soft text-lagoon-ink' : 'bg-garnet-soft text-garnet-ink'}`}>
              {message.text}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex gap-1 overflow-x-auto lg:w-48 lg:flex-shrink-0 lg:flex-col">
            {tabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                aria-pressed={activeTab === tab.name}
                className={`flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  activeTab === tab.name ? 'bg-raised text-ink' : 'text-ink-2 hover:bg-raised hover:text-ink'
                }`}
              >
                <tab.icon size={18} strokeWidth={1.75} />
                {tab.name}
              </button>
            ))}
          </div>

          <div className="min-w-0 flex-1 rounded-2xl border border-line bg-surface p-8">
            {activeTab === 'Profile' && (
              <Section
                title="Profile"
                subtitle="Your teammates see this next to your tasks and messages"
                actions={
                  <>
                    <Button variant="secondary" onClick={() => user && setProfileData({
                      username: user.username || '',
                      email: user.email || '',
                      bio: user.bio || '',
                      location: user.location || '',
                      jobTitle: user.jobTitle || ''
                    })}>Cancel</Button>
                    <Button onClick={saveProfile} loading={loading}>Save profile</Button>
                  </>
                }
              >
                <div className="mb-8 flex items-center gap-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                  <Avatar
                    name={user?.username}
                    src={avatarPreview || user?.avatar}
                    size="xl"
                    className={avatarUploading ? 'opacity-50' : ''}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" loading={avatarUploading} onClick={() => fileInputRef.current?.click()}>Change photo</Button>
                    {avatarPreview && (
                      <Button size="sm" variant="ghost" onClick={() => setAvatarPreview(null)}>Remove</Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Input label="Username" name="username" value={profileData.username} onChange={handleProfileChange} />
                  <Input label="Job title" name="jobTitle" value={profileData.jobTitle} onChange={handleProfileChange} />
                  <Input label="Email" name="email" value={profileData.email} onChange={handleProfileChange} />
                  <Input label="Location" name="location" value={profileData.location} onChange={handleProfileChange} />
                </div>

                <div className="mt-5">
                  <Field label="Bio">
                    <textarea
                      name="bio"
                      className="field h-28 resize-none py-2.5"
                      placeholder="What you work on"
                      value={profileData.bio}
                      onChange={handleProfileChange}
                    />
                  </Field>
                </div>
              </Section>
            )}

            {activeTab === 'Security' && (
              <Section
                title="Password"
                subtitle="Use at least 6 characters"
                actions={
                  <>
                    <Button variant="secondary" onClick={() => setSecurityData({ oldPassword: '', newPassword: '', confirmPassword: '' })}>Cancel</Button>
                    <Button onClick={updatePassword} loading={loading}>Change password</Button>
                  </>
                }
              >
                <div className="max-w-sm space-y-5">
                  <Input type="password" label="Current password" name="oldPassword" autoComplete="current-password" value={securityData.oldPassword} onChange={handleSecurityChange} />
                  <Input type="password" label="New password" name="newPassword" autoComplete="new-password" value={securityData.newPassword} onChange={handleSecurityChange} />
                  <Input type="password" label="Repeat new password" name="confirmPassword" autoComplete="new-password" value={securityData.confirmPassword} onChange={handleSecurityChange} />
                </div>
              </Section>
            )}

            {activeTab === 'Notifications' && (
              <Section
                title="Notifications"
                subtitle="Choose what Trackly tells you about"
                actions={
                  <>
                    <Button variant="secondary" onClick={() => user?.notificationPreferences && setNotificationPrefs(user.notificationPreferences)}>Cancel</Button>
                    <Button onClick={saveNotificationPrefs} loading={loading}>Save notifications</Button>
                  </>
                }
              >
                <ul className="divide-y divide-line">
                  {NOTIFICATION_OPTIONS.map((pref) => (
                    <li key={pref.id} className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0">
                      <div>
                        <h3 className="text-sm font-medium text-ink">{pref.label}</h3>
                        <p className="mt-0.5 text-sm text-ink-3">{pref.desc}</p>
                      </div>
                      <Toggle label={pref.label} checked={notificationPrefs[pref.id]} onChange={() => handleNotificationToggle(pref.id)} />
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {activeTab === 'Appearance' && (
              <Section title="Appearance" subtitle="Saved on this device">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {THEME_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => dispatch(setTheme(option.id))}
                      aria-pressed={currentTheme === option.id}
                      className={`overflow-hidden rounded-2xl border text-left transition-colors ${currentTheme === option.id ? 'border-lagoon' : 'border-line hover:border-line-strong'}`}
                    >
                      <svg viewBox="0 0 240 120" className="on-rail block w-full" aria-hidden="true">
                        <rect width="240" height="120" fill={option.page} />
                        <rect width="48" height="120" fill={option.rail} />
                        <rect x="64" y="16" width="160" height="88" rx="8" fill={option.card} />
                        <rect x="80" y="32" width="72" height="8" rx="4" fill={option.text} />
                        <rect x="80" y="72" width="56" height="6" rx="3" fill="var(--lagoon)" />
                        <rect x="138" y="72" width="20" height="6" rx="3" fill="var(--garnet)" />
                        <rect x="160" y="72" width="32" height="6" rx="3" fill="var(--marigold)" />
                      </svg>
                      <span className="flex h-12 items-center justify-between border-t border-line px-4 text-sm font-medium text-ink">
                        {option.label}
                        {currentTheme === option.id && <Check size={16} className="text-lagoon-ink" />}
                      </span>
                    </button>
                  ))}
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
