'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

export default function EditProjectPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    projectName: '',
    projectType: '',
    teamSize: '',
    estimatedTimelineMonths: '',
    complexityScore: '',
    methodologyUsed: '',
    teamExperienceLevel: '',
    budget: '',
    priorityLevel: '',
    projectManagerExperience: '',
  });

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
      const p = res.data;
      setFormData({
        projectName: p.projectName,
        projectType: p.projectType,
        teamSize: p.teamSize,
        estimatedTimelineMonths: p.estimatedTimelineMonths,
        complexityScore: p.complexityScore,
        methodologyUsed: p.methodologyUsed,
        teamExperienceLevel: p.teamExperienceLevel,
        budget: p.budget,
        priorityLevel: p.priorityLevel,
        projectManagerExperience: p.projectManagerExperience,
      });
    } catch (err) {
      toast.error('Failed to load project');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      // Re-predict risk with new data
      const mlRes = await axios.post('http://localhost:8000/predict', {
        Project_Type: formData.projectType,
        Team_Size: Number(formData.teamSize),
        Estimated_Timeline_Months: Number(formData.estimatedTimelineMonths),
        Complexity_Score: Number(formData.complexityScore),
        Methodology_Used: formData.methodologyUsed,
        Team_Experience_Level: formData.teamExperienceLevel,
        Project_Budget_USD: Number(formData.budget),
        Priority_Level: formData.priorityLevel,
        Project_Manager_Experience: formData.projectManagerExperience,
      });

      const { riskLevel, riskReason } = mlRes.data;

      await axios.put(`http://localhost:5000/api/projects/${id}`, {
        ...formData,
        teamSize: Number(formData.teamSize),
        estimatedTimelineMonths: Number(formData.estimatedTimelineMonths),
        complexityScore: Number(formData.complexityScore),
        budget: Number(formData.budget),
        riskLevel,
        riskReason,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Project updated with new risk prediction!');
      setTimeout(() => router.push('/dashboard'), 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update project');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      <Toaster position="top-right" />

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.logo}><span>⚡</span><span style={styles.logoText}>RiskAI</span></div>
        <button onClick={() => router.push('/dashboard')} style={styles.backBtn}>
          ← Back to Dashboard
        </button>
      </div>

      <div style={styles.main}>
        <h1 style={styles.title}>Edit Project</h1>
        <p style={styles.subtitle}>Update details to get a new AI risk prediction</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Project Name</label>
            <input
              type="text"
              name="projectName"
              value={formData.projectName}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.grid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Project Type</label>
              <select name="projectType" value={formData.projectType} onChange={handleChange} required style={styles.input}>
                <option value="">Select type</option>
                <option>IT</option>
                <option>Construction</option>
                <option>Healthcare</option>
                <option>Manufacturing</option>
                <option>Marketing</option>
                <option>R&D</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Priority Level</label>
              <select name="priorityLevel" value={formData.priorityLevel} onChange={handleChange} required style={styles.input}>
                <option value="">Select priority</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Team Size</label>
              <input type="number" name="teamSize" value={formData.teamSize} onChange={handleChange} required min="1" style={styles.input} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Timeline (Months)</label>
              <input type="number" name="estimatedTimelineMonths" value={formData.estimatedTimelineMonths} onChange={handleChange} required min="1" style={styles.input} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Complexity Score (1-10)</label>
              <input type="number" name="complexityScore" value={formData.complexityScore} onChange={handleChange} required min="1" max="10" style={styles.input} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Budget (USD)</label>
              <input type="number" name="budget" value={formData.budget} onChange={handleChange} required min="0" style={styles.input} />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Methodology Used</label>
              <select name="methodologyUsed" value={formData.methodologyUsed} onChange={handleChange} required style={styles.input}>
                <option value="">Select methodology</option>
                <option>Agile</option>
                <option>Scrum</option>
                <option>Kanban</option>
                <option>Waterfall</option>
                <option>Hybrid</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Team Experience Level</label>
              <select name="teamExperienceLevel" value={formData.teamExperienceLevel} onChange={handleChange} required style={styles.input}>
                <option value="">Select level</option>
                <option>Junior</option>
                <option>Mixed</option>
                <option>Senior</option>
                <option>Expert</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Project Manager Experience</label>
              <select name="projectManagerExperience" value={formData.projectManagerExperience} onChange={handleChange} required style={styles.input}>
                <option value="">Select PM experience</option>
                <option value="Junior PM">Junior PM</option>
                <option value="Mid-level PM">Mid-level PM</option>
                <option value="Senior PM">Senior PM</option>
                <option value="Certified PM">Certified PM</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? '🔄 Updating...' : '⚡ Update & Re-predict Risk'}
          </button>
        </form>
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
  title: { fontSize: '26px', fontWeight: '700', color: '#f1f5f9', marginBottom: '6px' },
  subtitle: { fontSize: '14px', color: '#94a3b8', marginBottom: '32px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#94a3b8' },
  input: {
    padding: '12px 16px', borderRadius: '8px', border: '1px solid #334155',
    background: '#1e293b', color: '#f1f5f9', fontSize: '14px', outline: 'none',
  },
  button: {
    padding: '14px', borderRadius: '10px', border: 'none',
    background: '#6366f1', color: '#fff', fontSize: '15px',
    fontWeight: '600', cursor: 'pointer', marginTop: '8px',
  },
};