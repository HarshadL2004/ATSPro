/**
 * CHART.JS CONFIGURATION & OPTIMIZATION GUIDE
 * Enhanced for accurate ATS data visualization
 */

// Default Chart.js options for consistent styling
export const defaultChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      display: true,
      position: 'top',
      labels: {
        color: '#b8b8b8',
        font: {
          size: 13,
          weight: 600,
          family: 'system-ui, -apple-system, sans-serif'
        },
        padding: 16,
        boxWidth: 12,
        usePointStyle: false,
        borderRadius: 2
      }
    },
    tooltip: {
      backgroundColor: 'rgba(13, 13, 13, 0.95)',
      titleColor: '#ffffff',
      bodyColor: '#b8b8b8',
      borderColor: 'rgba(99, 102, 241, 0.5)',
      borderWidth: 1,
      padding: 12,
      displayColors: true,
      callbacks: {
        labelColor: (context) => ({
          borderColor: context.dataset.borderColor,
          backgroundColor: context.dataset.backgroundColor
        })
      },
      font: {
        size: 12,
        weight: 500,
        family: 'system-ui, -apple-system, sans-serif'
      },
      cornerRadius: 8,
      titleMarginBottom: 8,
      bodySpacing: 8
    },
    filler: {
      propagate: true
    }
  }
};

/**
 * LINE CHART - ATS Score Trend
 * Displays resume scores over time
 */
export const lineChartOptions = {
  ...defaultChartOptions,
  scales: {
    y: {
      min: 0,
      max: 100,
      grid: {
        color: 'rgba(255, 255, 255, 0.04)',
        drawBorder: false,
        drawTicks: false
      },
      ticks: {
        color: '#898989',
        font: {
          size: 11,
          weight: 500
        },
        padding: 8,
        stepSize: 20
      }
    },
    x: {
      grid: {
        display: false,
        drawBorder: false
      },
      ticks: {
        color: '#898989',
        font: {
          size: 11,
          weight: 500
        },
        padding: 8
      }
    }
  }
};

/**
 * BAR CHART - Skill Categories
 * Shows skill distribution across categories
 */
export const barChartOptions = {
  ...defaultChartOptions,
  indexAxis: 'y',
  scales: {
    x: {
      grid: {
        color: 'rgba(255, 255, 255, 0.04)',
        drawBorder: false
      },
      ticks: {
        color: '#898989',
        font: {
          size: 11,
          weight: 500
        },
        padding: 8,
        stepSize: 2
      }
    },
    y: {
      grid: {
        display: false,
        drawBorder: false
      },
      ticks: {
        color: '#898989',
        font: {
          size: 12,
          weight: 500
        },
        padding: 12
      }
    }
  }
};

/**
 * DOUGHNUT CHART - Grade Distribution
 * Shows breakdown of resume grades
 */
export const doughnutChartOptions = {
  ...defaultChartOptions,
  plugins: {
    ...defaultChartOptions.plugins,
    legend: {
      ...defaultChartOptions.plugins.legend,
      position: 'bottom'
    }
  }
};

/**
 * RADAR CHART - Resume Completeness
 * Displays all ATS criteria fulfillment
 */
export const radarChartOptions = {
  ...defaultChartOptions,
  scales: {
    r: {
      min: 0,
      max: 100,
      ticks: {
        color: '#898989',
        font: {
          size: 11,
          weight: 500
        },
        stepSize: 20,
        showLabelBackdrop: false
      },
      grid: {
        color: 'rgba(99, 102, 241, 0.1)',
        circular: true
      },
      angleLines: {
        color: 'rgba(255, 255, 255, 0.04)'
      }
    }
  }
};

/**
 * POLAR AREA CHART - Skill Distribution
 * Alternative view for skill categories
 */
export const polarChartOptions = {
  ...defaultChartOptions,
  plugins: {
    ...defaultChartOptions.plugins,
    legend: {
      ...defaultChartOptions.plugins.legend,
      position: 'right'
    }
  },
  scales: {
    r: {
      min: 0,
      max: 100,
      ticks: {
        color: '#898989',
        font: {
          size: 11,
          weight: 500
        },
        stepSize: 20,
        showLabelBackdrop: false
      },
      grid: {
        color: 'rgba(99, 102, 241, 0.1)'
      },
      angleLines: {
        color: 'rgba(255, 255, 255, 0.04)'
      }
    }
  }
};

/**
 * PIE CHART - Summary Statistics
 * Shows key metric breakdown
 */
export const pieChartOptions = {
  ...defaultChartOptions,
  plugins: {
    ...defaultChartOptions.plugins,
    legend: {
      ...defaultChartOptions.plugins.legend,
      position: 'bottom'
    }
  }
};

/**
 * COLOR PALETTES
 * Consistent color scheme for all charts
 */
export const colorPalette = {
  primary: 'rgba(99, 102, 241, 1)',
  primaryLight: 'rgba(99, 102, 241, 0.15)',
  secondary: 'rgba(139, 92, 246, 1)',
  secondaryLight: 'rgba(139, 92, 246, 0.15)',
  success: 'rgba(16, 185, 129, 1)',
  successLight: 'rgba(16, 185, 129, 0.15)',
  warning: 'rgba(245, 158, 11, 1)',
  warningLight: 'rgba(245, 158, 11, 0.15)',
  error: 'rgba(239, 68, 68, 1)',
  errorLight: 'rgba(239, 68, 68, 0.15)',
  info: 'rgba(59, 130, 246, 1)',
  infoLight: 'rgba(59, 130, 246, 0.15)',
  tertiary: 'rgba(6, 182, 212, 1)',
  tertiaryLight: 'rgba(6, 182, 212, 0.15)'
};

/**
 * GRADE COLORS
 * Color coding for ATS grades
 */
export const gradeColors = {
  'A+': 'rgba(16, 185, 129, 0.9)',
  'A': 'rgba(16, 185, 129, 0.8)',
  'B+': 'rgba(59, 130, 246, 0.9)',
  'B': 'rgba(59, 130, 246, 0.8)',
  'C+': 'rgba(245, 158, 11, 0.9)',
  'C': 'rgba(245, 158, 11, 0.8)',
  'D': 'rgba(239, 68, 68, 0.8)',
  'F': 'rgba(107, 114, 128, 0.8)'
};

/**
 * SKILL CATEGORY COLORS
 * Distinct colors for each skill category
 */
export const skillCategoryColors = {
  programming: 'rgba(99, 102, 241, 0.85)',
  web: 'rgba(139, 92, 246, 0.85)',
  database: 'rgba(16, 185, 129, 0.85)',
  cloud: 'rgba(245, 158, 11, 0.85)',
  data: 'rgba(239, 68, 68, 0.85)',
  soft: 'rgba(59, 130, 246, 0.85)'
};

/**
 * Calculate accurate percentage
 */
export const calculatePercentage = (current, total) => {
  if (total === 0) return 0;
  return Math.round((current / total) * 100);
};

/**
 * Format large numbers with abbreviation
 */
export const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

/**
 * Get grade color based on score
 */
export const getGradeColor = (grade) => {
  return gradeColors[grade] || gradeColors['D'];
};

/**
 * Get skill category color
 */
export const getSkillCategoryColor = (category) => {
  return skillCategoryColors[category] || skillCategoryColors['programming'];
};

/**
 * Validate chart data integrity
 */
export const validateChartData = (data) => {
  if (!Array.isArray(data)) return false;
  return data.every(item => typeof item === 'number' && !isNaN(item));
};

/**
 * Ensure data is within valid range
 */
export const normalizeData = (data, min = 0, max = 100) => {
  return data.map(item => Math.max(min, Math.min(max, item)));
};

/**
 * Calculate trend indicator
 */
export const calculateTrend = (currentValue, previousValue) => {
  if (previousValue === 0) return 0;
  const change = ((currentValue - previousValue) / previousValue) * 100;
  return parseFloat(change.toFixed(1));
};

/**
 * Format chart labels for readability
 */
export const formatLabel = (label, maxLength = 20) => {
  if (label.length <= maxLength) return label;
  return label.substring(0, maxLength - 3) + '...';
};

export default {
  defaultChartOptions,
  lineChartOptions,
  barChartOptions,
  doughnutChartOptions,
  radarChartOptions,
  polarChartOptions,
  pieChartOptions,
  colorPalette,
  gradeColors,
  skillCategoryColors,
  calculatePercentage,
  formatNumber,
  getGradeColor,
  getSkillCategoryColor,
  validateChartData,
  normalizeData,
  calculateTrend,
  formatLabel
};
