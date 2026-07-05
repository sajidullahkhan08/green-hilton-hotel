import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiShield, FiEdit2, FiLock, FiCheck, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';

const ROLE_COLORS = {
  owner:        { bg: '#fef3c7', color: '#92400e', label: 'Owner' },
  manager:      { bg: '#dbeafe', color: '#1e40af', label: 'Manager' },
  receptionist: { bg: '#d1fae5', color: '#065f46', label: 'Receptionist' },
};

export default function StaffProfile() {
  const { user: authUser, checkAuth } = useAuth();

  const [profile, setProfile]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [editMode, setEditMode]     = useState(false);
  const [form, setForm]             = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving]         = useState(false);

  const [pwForm, setPwForm]         = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving]     = useState(false);
  const [showPwSection, setShowPwSection] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/profile');
      setProfile(data.data);
      setForm({ name: data.data.name, email: data.data.email, phone: data.data.phone });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put('/admin/profile', form);
      setProfile(data.data);
      toast.success('Profile updated!');
      setEditMode(false);
      await checkAuth(); // refresh AuthContext user
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    if (pwForm.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setPwSaving(true);
    try {
      await API.put('/admin/profile/password', {
        currentPassword: pwForm.currentPassword,
        newPassword:     pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPwSection(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    }
    setPwSaving(false);
  };

  if (loading) return <div className="spinner-overlay"><div className="spinner" /></div>;

  const roleCfg = ROLE_COLORS[profile?.role] || ROLE_COLORS.receptionist;

  return (
    <div className="animate-fade-in">
      <div className="admin-page-header">
        <h1>My Profile</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* ── Left Card: Avatar + Meta ── */}
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div className="staff-avatar">
            <FiUser size={36} />
          </div>
          <h2 style={{ marginTop: '1rem', marginBottom: '0.25rem', fontSize: '1.3rem' }}>
            {profile?.name}
          </h2>
          <span
            className="badge"
            style={{
              background: roleCfg.bg,
              color: roleCfg.color,
              padding: '0.35rem 1rem',
              fontSize: '0.82rem',
              textTransform: 'capitalize',
              fontWeight: 700,
            }}
          >
            <FiShield style={{ marginRight: '0.3rem' }} />
            {roleCfg.label}
          </span>

          <div style={{ marginTop: '1.5rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="staff-info-row">
              <FiMail size={14} />
              <span style={{ fontSize: '0.88rem', wordBreak: 'break-all' }}>{profile?.email}</span>
            </div>
            <div className="staff-info-row">
              <FiPhone size={14} />
              <span style={{ fontSize: '0.88rem' }}>{profile?.phone}</span>
            </div>
            <div className="staff-info-row">
              <FiCalendar size={14} />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Member since {new Date(profile?.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' })}
              </span>
            </div>
          </div>
        </div>

        {/* ── Right: Edit + Password ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Edit Profile Card */}
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiEdit2 size={16} /> Profile Information
              </h3>
              {!editMode && (
                <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>
                  <FiEdit2 size={13} /> Edit
                </button>
              )}
            </div>

            {editMode ? (
              <form onSubmit={handleProfileSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      className="form-control"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      className="form-control"
                      required
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <FiCheck size={14} /> {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => {
                    setEditMode(false);
                    setForm({ name: profile.name, email: profile.email, phone: profile.phone });
                  }}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="staff-field-display">
                  <span className="staff-field-label">Full Name</span>
                  <span className="staff-field-value">{profile?.name}</span>
                </div>
                <div className="staff-field-display">
                  <span className="staff-field-label">Phone</span>
                  <span className="staff-field-value">{profile?.phone}</span>
                </div>
                <div className="staff-field-display" style={{ gridColumn: '1 / -1' }}>
                  <span className="staff-field-label">Email</span>
                  <span className="staff-field-value">{profile?.email}</span>
                </div>
                <div className="staff-field-display">
                  <span className="staff-field-label">Role</span>
                  <span className="staff-field-value" style={{ textTransform: 'capitalize' }}>{profile?.role}</span>
                </div>
              </div>
            )}
          </div>

          {/* Change Password Card */}
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showPwSection ? '1.5rem' : 0 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiLock size={16} /> Change Password
              </h3>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowPwSection(v => !v)}
              >
                {showPwSection ? 'Cancel' : 'Change'}
              </button>
            </div>

            {showPwSection && (
              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label>Current Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={pwForm.currentPassword}
                    onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>New Password *</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      value={pwForm.newPassword}
                      onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                      placeholder="Min 6 characters"
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password *</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      value={pwForm.confirmPassword}
                      onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={pwSaving}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <FiLock size={14} /> {pwSaving ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
