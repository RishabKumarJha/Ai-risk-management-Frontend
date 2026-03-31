'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

export default function ViewProjectPage() {
  const router = useRouter();
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    fetchProject(token);
  }, []);

  const fetchProject = async (token) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProject(res.data);
    } catch (err) {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk) => {
    const colors = { Low: '#22c55e', Medium: '#f59e0b', High: '#f97316', Critical: '#ef4444' };
    return colors[risk] || '#94a3b8';
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;
  if (!project) return <div style={styles.loading}>Project not found</div>;

  return (
    <div style={styles.container}>
      <Toaster position="top-right" />

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.logo}><span>⚡</span><span style={styles.logoText}>RiskAI</span></div>
        <button onClick={() => router.push('/dashboard')} style={styles.backBtn}>← Back to Dashboard</button>
      </div>

      <div style={styles.main}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{project.projectName}</h1>
            <p style={styles.subtitle}>Created on {new Date(project.createdAt).toLocaleDateString()}</p>
          </div>
          <span style={{ ...styles.riskBadge, background: getRiskColor(project.riskLevel) + '22', color: getRiskColor(project.riskLevel), border: `1px solid ${getRiskColor(project.riskLevel)}` }}>
            {project.riskLevel} Risk
          </span>
        </div>

        {/* Risk Reason */}
        {project.riskReason && (
          <div style={styles.reasonCard}>
            <h3 style={styles.reasonTitle}>🤖 AI Risk Analysis</h3>
            <p style={styles.reasonText}>{project.riskReason}</p>
          </div>
        )}

        {/* Project Details */}
        <div style={styles.detailsCard}>
          <h3 style={styles.sectionTitle}>Project Details</h3>
          <div style={styles.grid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Project Type</span>
              <span style={styles.detailValue}>{project.projectType}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Priority Level</span>
              <span style={styles.detailValue}>{project.priorityLevel}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Team Size</span>
              <span style={styles.detailValue}>{project.teamSize} members</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Timeline</span>
              <span style={styles.detailValue}>{project.estimatedTimelineMonths} months</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Complexity Score</span>
              <span style={styles.detailValue}>{project.complexityScore} / 10</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Budget</span>
              <span style={styles.detailValue}>${project.budget?.toLocaleString()}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Methodology</span>
              <span style={styles.detailValue}>{project.methodologyUsed}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Team Experience</span>
              <span style={styles.detailValue}>{project.teamExperienceLevel}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>PM Experience</span>
              <span style={styles.detailValue}>{project.projectManagerExperience}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <button onClick={() => router.push(`/projects/edit/${project._id}`)} style={styles.editBtn}>
            Edit Project
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0f172a' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' },
  navbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '16px 32px', background: '#1e293b', borderBottom: '1px solid #334155',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '20px' },
  logoText: { fontWeight: '700', color: '#6366f1' },
  backBtn: {
    padding: '8px 16px', borderRadius: '8px', border: '1px solid #334155',
    background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '13px',
  },
  main: { maxWidth: '800px', margin: '0 auto', padding: '32px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', color: '#f1f5f9' },
  subtitle: { fontSize: '13px', color: '#94a3b8', marginTop: '4px' },
  riskBadge: { fontSize: '14px', fontWeight: '600', padding: '8px 16px', borderRadius: '20px' },
  reasonCard: {
    background: '#1e293b', borderRadius: '12px', padding: '20px',
    border: '1px solid #6366f1', marginBottom: '20px',
  },
  reasonTitle: { fontSize: '15px', fontWeight: '600', color: '#6366f1', marginBottom: '10px' },
  reasonText: { fontSize: '14px', color: '#cbd5e1', lineHeight: '1.6' },
  detailsCard: {
    background: '#1e293b', borderRadius: '12px', padding: '24px',
    border: '1px solid #334155', marginBottom: '24px',
  },
  sectionTitle: { fontSize: '16px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' },
  detailItem: { display: 'flex', flexDirection: 'column', gap: '4px' },
  detailLabel: { fontSize: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' },
  detailValue: { fontSize: '15px', color: '#f1f5f9', fontWeight: '500' },
  actions: { display: 'flex', gap: '12px' },
  editBtn: {
    padding: '12px 24px', borderRadius: '10px', border: 'none',
    background: '#6366f1', color: '#fff', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer',
  },
};