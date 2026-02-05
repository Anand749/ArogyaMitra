// Global UI Rule: Status-Based Background Colors
// This utility provides consistent color schemes based on risk status across the application

export const getStatusBackground = (status) => {
  const statusLower = status?.toLowerCase() || '';
  
  // Safe status variations
  if (statusLower.includes('safe') || statusLower.includes('normal') || statusLower.includes('resolved') || statusLower.includes('stable')) {
    return {
      background: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      badge: 'bg-green-100 text-green-800'
    };
  }
  
  // Moderate status variations
  if (statusLower.includes('moderate') || statusLower.includes('pending') || statusLower.includes('warning') || statusLower.includes('yellow')) {
    return {
      background: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      badge: 'bg-yellow-100 text-yellow-800'
    };
  }
  
  // High risk status variations
  if (statusLower.includes('high') || statusLower.includes('critical') || statusLower.includes('danger') || statusLower.includes('red') || statusLower.includes('overdue')) {
    return {
      background: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      badge: 'bg-red-100 text-red-800'
    };
  }
  
  // Default case
  return {
    background: 'bg-gray-50',
    border: 'border-gray-200',
    text: 'text-gray-800',
    badge: 'bg-gray-100 text-gray-800'
  };
};

// Water quality specific status determination
export const getWaterQualityStatus = (pH, turbidity) => {
  if (pH >= 8.5 || turbidity >= 5) {
    return 'high'; // High contamination
  } else if ((pH > 7.5 && pH < 8.5) || (turbidity > 3 && turbidity < 5)) {
    return 'moderate'; // Moderate contamination
  } else {
    return 'safe'; // Normal
  }
};

// Patient status determination based on days of illness
export const getPatientStatus = (days) => {
  if (days >= 7) {
    return 'high'; // Critical - needs immediate attention
  } else if (days >= 3) {
    return 'moderate'; // Moderate - monitor closely
  } else {
    return 'safe'; // Stable
  }
};
