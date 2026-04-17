/**
 * ENHANCED DASHBOARD COMPONENT - KEY IMPROVEMENTS
 * Copy these sections into your Dashboard.jsx
 */

import React from "react";
import { useEffect, useState } from "react";
import { uploadResume, getHistory } from "../api/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PolarAreaController,
  PieController,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Radar, PolarArea, Pie } from 'react-chartjs-2';

// IMPORT CHART CONFIGURATION
import {
  lineChartOptions,
  barChartOptions,
  doughnutChartOptions,
  radarChartOptions,
  polarChartOptions,
  colorPalette,
  gradeColors,
  skillCategoryColors,
  normalizeData,
  calculatePercentage,
  validateChartData
} from '../utils/chartConfig';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PolarAreaController,
  PieController,
  Filler
);

export default function Dashboard({ token }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalResumes: 0,
    averageScore: 0,
    averageSkills: 0,
    averageCompleteness: 0,
    gradeDistribution: { A: 0, B: 0, C: 0, D: 0, F: 0 }
  });

  const upload = async () => {
    try {
      setError(null);
      setLoading(true);
      if (!file) {
        setError("Please select a file first");
        setLoading(false);
        return;
      }
      const res = await uploadResume(file, token);
      setResult(res.data);
      const h = await getHistory(token);
      setHistory(h.data);
      calculateStats(h.data);
    } catch (err) {
      console.error("Upload failed:", err);
      setError(err.response?.data?.msg || err.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * IMPROVED STATS CALCULATION
   * Now includes more detailed metrics
   */
  const calculateStats = (data) => {
    const total = data.length;
    
    // Calculate averages
    const avgScore = total > 0 ? data.reduce((sum, item) => sum + (item.score || 0), 0) / total : 0;
    const avgSkills = total > 0 ? data.reduce((sum, item) => sum + (item.metrics?.total_skills || 0), 0) / total : 0;
    const avgCompleteness = total > 0 ? data.reduce((sum, item) => sum + (item.metrics?.completeness_percentage || 0), 0) / total : 0;

    // Calculate grade distribution - IMPROVED HANDLING
    const grades = { 
      'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C+': 0, 'C': 0, 'D': 0, 'F': 0 
    };
    
    data.forEach(item => {
      const grade = item.grade || 'F';
      if (grades.hasOwnProperty(grade)) {
        grades[grade] = (grades[grade] || 0) + 1;
      }
    });

    setStats({
      totalResumes: total,
      averageScore: Math.round(avgScore),
      averageSkills: Math.round(avgSkills),
      averageCompleteness: Math.round(avgCompleteness),
      gradeDistribution: grades
    });
  };

  useEffect(() => {
    if (!token) return;
    getHistory(token)
      .then(r => {
        setHistory(r.data);
        calculateStats(r.data);
      })
      .catch(err => {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.reload();
        }
      });
  }, [token]);

  /**
   * IMPROVED ATS SCORE TREND CHART
   * Uses enhanced chart options and data normalization
   */
  const chartData = {
    labels: history.slice(-10).map((_, i) => `Resume ${i + 1}`),
    datasets: [{
      label: 'ATS Score',
      data: normalizeData(history.slice(-10).map(h => h.score || 0), 0, 100),
      borderColor: colorPalette.primary,
      backgroundColor: colorPalette.primaryLight,
      borderWidth: 3,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: colorPalette.primary,
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: colorPalette.primary,
      pointHoverBorderWidth: 3,
    }]
  };

  /**
   * IMPROVED GRADE DISTRIBUTION CHART
   * Shows accurate grade breakdown with proper colors
   */
  const gradeData = {
    labels: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    datasets: [{
      data: [
        stats.gradeDistribution?.['A+'] || 0,
        stats.gradeDistribution?.A || 0,
        stats.gradeDistribution?.['B+'] || 0,
        stats.gradeDistribution?.B || 0,
        stats.gradeDistribution?.['C+'] || 0,
        stats.gradeDistribution?.C || 0,
        stats.gradeDistribution?.D || 0,
        stats.gradeDistribution?.F || 0
      ],
      backgroundColor: [
        gradeColors['A+'],
        gradeColors['A'],
        gradeColors['B+'],
        gradeColors['B'],
        gradeColors['C+'],
        gradeColors['C'],
        gradeColors['D'],
        gradeColors['F']
      ],
      borderColor: [
        'rgba(16, 185, 129, 1)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(59, 130, 246, 1)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(245, 158, 11, 1)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 1)',
        'rgba(107, 114, 128, 1)'
      ],
      borderWidth: 2,
      hoverBorderWidth: 4,
      hoverOffset: 8,
    }]
  };

  /**
   * IMPROVED RESUME COMPLETENESS RADAR CHART
   * Accurately displays all 6 ATS criteria sections
   */
  const completenessData = {
    labels: ['Contact Info', 'Summary', 'Experience', 'Education', 'Skills', 'Certifications'],
    datasets: [{
      label: 'Completeness Score',
      data: result ? [
        (result.completeness?.contact_info ? 100 : 0),
        (result.completeness?.summary ? 100 : 0),
        (result.completeness?.experience ? 100 : 0),
        (result.completeness?.education ? 100 : 0),
        (result.completeness?.skills ? 100 : 0),
        (result.completeness?.certifications ? 100 : 0)
      ] : [0, 0, 0, 0, 0, 0],
      backgroundColor: colorPalette.primaryLight,
      borderColor: colorPalette.primary,
      borderWidth: 3,
      pointBackgroundColor: colorPalette.primary,
      pointBorderColor: '#fff',
      pointBorderWidth: 3,
      pointRadius: 6,
      pointHoverRadius: 10,
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: colorPalette.primary,
      pointHoverBorderWidth: 4,
    }]
  };

  /**
   * IMPROVED SKILL CATEGORIES BAR CHART
   * Shows exact skill counts per category
   */
  const skillCategoriesData = {
    labels: ['Programming', 'Web Dev', 'Database', 'Cloud', 'Data Science', 'Soft Skills'],
    datasets: [{
      label: 'Skills Found',
      data: result?.skills_found ? [
        (Array.isArray(result.skills_found.programming) ? result.skills_found.programming.length : 0),
        (Array.isArray(result.skills_found.web) ? result.skills_found.web.length : 0),
        (Array.isArray(result.skills_found.database) ? result.skills_found.database.length : 0),
        (Array.isArray(result.skills_found.cloud) ? result.skills_found.cloud.length : 0),
        (Array.isArray(result.skills_found.data) ? result.skills_found.data.length : 0),
        (Array.isArray(result.skills_found.soft) ? result.skills_found.soft.length : 0)
      ] : [0, 0, 0, 0, 0, 0],
      backgroundColor: [
        skillCategoryColors.programming,
        skillCategoryColors.web,
        skillCategoryColors.database,
        skillCategoryColors.cloud,
        skillCategoryColors.data,
        skillCategoryColors.soft
      ],
      borderColor: [
        'rgba(99, 102, 241, 1)',
        'rgba(139, 92, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
        'rgba(59, 130, 246, 1)'
      ],
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
      hoverBorderWidth: 3,
      hoverBorderColor: '#fff',
    }]
  };

  /**
   * IMPROVED SKILL DISTRIBUTION POLAR CHART
   * Alternative visualization for skill spread
   */
  const polarSkillData = {
    labels: ['Programming', 'Web Dev', 'Database', 'Cloud', 'Data Science', 'Soft Skills'],
    datasets: [{
      data: result?.skills_found ? [
        (Array.isArray(result.skills_found.programming) ? result.skills_found.programming.length : 0),
        (Array.isArray(result.skills_found.web) ? result.skills_found.web.length : 0),
        (Array.isArray(result.skills_found.database) ? result.skills_found.database.length : 0),
        (Array.isArray(result.skills_found.cloud) ? result.skills_found.cloud.length : 0),
        (Array.isArray(result.skills_found.data) ? result.skills_found.data.length : 0),
        (Array.isArray(result.skills_found.soft) ? result.skills_found.soft.length : 0)
      ] : [0, 0, 0, 0, 0, 0],
      backgroundColor: [
        skillCategoryColors.programming,
        skillCategoryColors.web,
        skillCategoryColors.database,
        skillCategoryColors.cloud,
        skillCategoryColors.data,
        skillCategoryColors.soft
      ],
      borderColor: [
        'rgba(99, 102, 241, 1)',
        'rgba(139, 92, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
        'rgba(59, 130, 246, 1)'
      ],
      borderWidth: 2,
      hoverBorderWidth: 4,
      hoverOffset: 12,
    }]
  };

  /**
   * IMPROVED PERFORMANCE METRICS TREND
   * Shows multiple metrics over time
   */
  const metricsData = {
    labels: history.slice(-10).map((_, i) => `Resume ${i + 1}`),
    datasets: [
      {
        label: 'ATS Score',
        data: normalizeData(history.slice(-10).map(h => h.score || 0), 0, 100),
        borderColor: colorPalette.primary,
        backgroundColor: colorPalette.primaryLight,
        borderWidth: 3,
        fill: true,
        tension: 0.3,
        pointBackgroundColor: colorPalette.primary,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: 'Skills Count',
        data: history.slice(-10).map(h => h.metrics?.total_skills || 0),
        borderColor: colorPalette.success,
        backgroundColor: colorPalette.successLight,
        borderWidth: 3,
        fill: true,
        tension: 0.3,
        pointBackgroundColor: colorPalette.success,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: 'Completeness %',
        data: normalizeData(history.slice(-10).map(h => h.metrics?.completeness_percentage || 0), 0, 100),
        borderColor: colorPalette.info,
        backgroundColor: colorPalette.infoLight,
        borderWidth: 3,
        fill: true,
        tension: 0.3,
        pointBackgroundColor: colorPalette.info,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      }
    ]
  };

  return (
    <div className="container">
      {/* Navigation & Upload Section */}
      <div className="nav">
        <div className="brand">📊 ATS Analyzer</div>
        <button className="btn primary lg" onClick={upload} disabled={!file || loading}>
          {loading ? 'Analyzing...' : 'Analyze Resume'}
        </button>
      </div>

      {/* File Upload */}
      <div className="card mb-lg">
        <label className="form-label">Upload Resume (PDF)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="form-input"
        />
      </div>

      {error && <div className="card" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.4)' }}>{error}</div>}

      {/* Stats Grid */}
      {history.length > 0 && (
        <div className="stats-grid mb-lg">
          <div className="stat-card">
            <span className="stat-value">{stats.totalResumes}</span>
            <span className="stat-label">Total Resumes</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.averageScore}</span>
            <span className="stat-label">Avg Score</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.averageSkills}</span>
            <span className="stat-label">Avg Skills</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.averageCompleteness}%</span>
            <span className="stat-label">Avg Completeness</span>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid mb-lg">
        <div className="chart-container">
          <h3 className="chart-title">ATS Score Trend</h3>
          <Line data={chartData} options={lineChartOptions} />
        </div>

        <div className="chart-container">
          <h3 className="chart-title">Grade Distribution</h3>
          <Doughnut data={gradeData} options={doughnutChartOptions} />
        </div>
      </div>

      {result && (
        <div className="charts-grid mb-lg">
          <div className="chart-container">
            <h3 className="chart-title">Resume Completeness</h3>
            <Radar data={completenessData} options={radarChartOptions} />
          </div>

          <div className="chart-container">
            <h3 className="chart-title">Skill Categories</h3>
            <Bar data={skillCategoriesData} options={barChartOptions} />
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className="chart-container mb-lg">
          <h3 className="chart-title">Performance Metrics Trend</h3>
          <Line data={metricsData} options={lineChartOptions} />
        </div>
      )}

      {/* Result Details */}
      {result && (
        <div className="card">
          <h2 className="text-gradient mb-lg">Analysis Results</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div>
              <h4 className="mb-sm">Score</h4>
              <div className="stat-value">{result.score}/100</div>
              <span className="badge" style={{ background: `${gradeColors[result.grade]}20` }}>
                {result.grade}
              </span>
            </div>
            <div>
              <h4 className="mb-sm">Feedback</h4>
              <p className="text-secondary">{result.feedback}</p>
            </div>
            <div>
              <h4 className="mb-sm">Suggestions</h4>
              <ul className="list">
                {result.suggestions?.map((s, i) => (
                  <li key={i} className="item">{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
