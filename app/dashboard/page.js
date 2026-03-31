'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total: 0, low: 0, medium: 0, high: 0, critical: 0 });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchProjects(token);
  }, []);

  const fetchProjects = async (token) => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(res.data);
const data = res.data;
setStats({
  total: data.length,
  low: data.filter(p => p.riskLevel === 'Low').length,
  medium: data.filter(p => p.riskLevel === 'Medium').length,
  high: data.filter(p => p.riskLevel === 'High').length,
  critical: data.filter(p => p.riskLevel === 'Critical').length,
});
    } catch (err) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Project deleted!');
      setProjects(projects.filter(p => p._id !== id));
    } catch (err) {
      toast.error('Failed to delete project');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const filteredProjects = projects.filter(p =>
    p.projectName.toLowerCase().includes(search.toLowerCase())
  );

  const getRiskColor = (risk) => {
    const colors = {
      Low: '#22c55e',
      Medium: '#f59e0b',
      High: '#f97316',
      Critical: '#ef4444',
    };
    return colors[risk] || '#94a3b8';
  };

  return (
    <div style={styles.container}>
      <Toaster position="top-right" />

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.logo}>
          <span>⚡</span>
          <span style={styles.logoText}>RiskAI</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.userName}>👤 {user?.fullName}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      {/* Stats Cards */}
<div style={styles.statsGrid}>
  <div style={styles.statCard}>
    <p style={styles.statLabel}>Total Projects</p>
    <p style={styles.statValue}>{stats.total}</p>
  </div>
  <div style={{ ...styles.statCard, borderTop: '3px solid #22c55e' }}>
    <p style={styles.statLabel}>Low Risk</p>
    <p style={{ ...styles.statValue, color: '#22c55e' }}>{stats.low}</p>
  </div>
  <div style={{ ...styles.statCard, borderTop: '3px solid #f59e0b' }}>
    <p style={styles.statLabel}>Medium Risk</p>
    <p style={{ ...styles.statValue, color: '#f59e0b' }}>{stats.medium}</p>
  </div>
  <div style={{ ...styles.statCard, borderTop: '3px solid #f97316' }}>
    <p style={styles.statLabel}>High Risk</p>
    <p style={{ ...styles.statValue, color: '#f97316' }}>{stats.high}</p>
  </div>
  <div style={{ ...styles.statCard, borderTop: '3px solid #ef4444' }}>
    <p style={styles.statLabel}>Critical Risk</p>
    <p style={{ ...styles.statValue, color: '#ef4444' }}>{stats.critical}</p>
  </div>
</div>

{/* Main Content */}
      <div style={styles.main}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Projects</h1>
            <p style={styles.subtitle}>{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
          </div>
          <button onClick={() => router.push('/projects/new')} style={styles.newBtn}>
            + New Project
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="🔍 Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />

        {/* Projects Grid */}
        {loading ? (
          <p style={styles.empty}>Loading projects...</p>
        ) : filteredProjects.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyIcon}>📂</p>
            <p style={styles.emptyText}>No projects yet</p>
            <p style={styles.emptySubtext}>Click "New Project" to get started</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {filteredProjects.map(project => (
              <div key={project._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>{project.projectName}</h3>
                  <span style={{ ...styles.riskBadge, background: getRiskColor(project.riskLevel) + '22', color: getRiskColor(project.riskLevel), border: `1px solid ${getRiskColor(project.riskLevel)}` }}>
                    {project.riskLevel || 'Pending'}
                  </span>
                </div>
                <div style={styles.cardInfo}>
                  <span>📁 {project.projectType}</span>
                  <span>👥 Team: {project.teamSize}</span>
                  <span>⏱ {project.estimatedTimelineMonths} months</span>
                  <span>🎯 {project.priorityLevel}</span>
                </div>
                <div style={styles.cardFooter}>
                  <button onClick={() => router.push(`/projects/${project._id}`)} style={styles.viewBtn}>
                    View
                  </button>
                  <button onClick={() => router.push(`/projects/edit/${project._id}`)} style={styles.editBtn}>
                    Edit
                  </button>
                  <button onClick={() => deleteProject(project._id)} style={styles.deleteBtn}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0f172a' },
  navbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 32px', background: '#1e293b', borderBottom: '1px solid #334155',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '20px' },
  logoText: { fontWeight: '700', color: '#6366f1' },
  navRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  userName: { fontSize: '14px', color: '#94a3b8' },
  logoutBtn: {
    padding: '8px 16px', borderRadius: '8px', border: '1px solid #334155',
    background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '13px',
  },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', color: '#f1f5f9' },
  subtitle: { fontSize: '14px', color: '#94a3b8', marginTop: '4px' },
  newBtn: {
    padding: '12px 24px', borderRadius: '10px', border: 'none',
    background: '#6366f1', color: '#fff', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer',
  },
  search: {
    width: '100%', padding: '12px 16px', borderRadius: '10px',
    border: '1px solid #334155', background: '#1e293b',
    color: '#f1f5f9', fontSize: '14px', marginBottom: '24px', outline: 'none',
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  card: {
    background: '#1e293b', borderRadius: '12px', padding: '20px',
    border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '14px',
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: '16px', fontWeight: '600', color: '#f1f5f9' },
  riskBadge: { fontSize: '12px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px' },
  cardInfo: { display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '13px', color: '#94a3b8' },
  cardFooter: { display: 'flex', gap: '8px', marginTop: '4px' },
  viewBtn: {
    flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #6366f1',
    background: 'transparent', color: '#6366f1', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
  },
  editBtn: {
    flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #334155',
    background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '13px',
  },
  deleteBtn: {
    flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #ef444444',
    background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '13px',
  },
  emptyState: { textAlign: 'center', padding: '60px 0' },
  emptyIcon: { fontSize: '48px', marginBottom: '16px' },
  emptyText: { fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' },
  emptySubtext: { fontSize: '14px', color: '#94a3b8' },
  empty: { color: '#94a3b8', textAlign: 'center', padding: '40px' },

statsGrid: {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: '16px',
  marginBottom: '32px',
},
statCard: {
  background: '#1e293b',
  borderRadius: '12px',
  padding: '20px',
  border: '1px solid #334155',
  borderTop: '3px solid #6366f1',
},
statLabel: { fontSize: '13px', color: '#94a3b8', marginBottom: '8px' },
statValue: { fontSize: '28px', fontWeight: '700', color: '#f1f5f9', margin: '0' },


};