import { alertService } from './newAlertService';
import { Subcontract } from '@/types/subcontract';

// 5 Million EGP threshold
const SUBCONTRACTOR_LIMIT_THRESHOLD = 5000000;

interface AlertCheckResult {
  shouldCreateAlert: boolean;
  totalAmount: number;
  thresholdAmount: number;
}

/**
 * Calculate total contract value for a subcontractor across all subcontracts
 */
export const calculateSubcontractorTotal = (
  subcontractorId: string | null,
  subcontracts: Subcontract[]
): number => {
  if (!subcontractorId) return 0;
  
  console.log('Calculating total for subcontractor:', subcontractorId);
  console.log('Available subcontracts:', subcontracts.length);
  
  const filtered = subcontracts.filter(sc => {
    const match = String(sc.subcontractorId) === String(subcontractorId);
    if (match) {
      console.log('Matching subcontract:', sc.id, 'value:', sc.totalValue);
    }
    return match;
  });
  
  const total = filtered.reduce((sum, sc) => sum + (sc.totalValue || 0), 0);
  console.log('Total amount for subcontractor', subcontractorId, ':', total);
  
  return total;
};

/**
 * Check if a subcontractor has exceeded the threshold and needs an alert
 */
export const checkSubcontractorThreshold = async (
  subcontractorId: string | null,
  subcontractorName: string,
  projectId: string | null,
  projectName: string,
  subcontractId: string | null,
  subcontracts: Subcontract[],
  existingAlerts: any[] // Accept both camelCase and snake_case format
): Promise<AlertCheckResult> => {
  if (!subcontractorId) {
    return {
      shouldCreateAlert: false,
      totalAmount: 0,
      thresholdAmount: SUBCONTRACTOR_LIMIT_THRESHOLD
    };
  }

  const totalAmount = calculateSubcontractorTotal(subcontractorId, subcontracts);
  
  // Check if threshold exceeded
  if (totalAmount <= SUBCONTRACTOR_LIMIT_THRESHOLD) {
    return {
      shouldCreateAlert: false,
      totalAmount,
      thresholdAmount: SUBCONTRACTOR_LIMIT_THRESHOLD
    };
  }

  // Check if alert already exists for this subcontractor (to avoid duplicates)
  // Handle both camelCase (from API) and snake_case (from types)
  const alertExists = existingAlerts.some(alert => {
    const alertSubcontractorId = alert.subcontractor_id || alert.subcontractorId;
    const alertType = alert.type;
    const isDismissed = alert.is_dismissed ?? alert.isDismissed ?? false;
    
    return String(alertSubcontractorId) === String(subcontractorId) &&
      alertType === 'subcontractor_limit_exceeded' &&
      !isDismissed;
  });

  if (alertExists) {
    return {
      shouldCreateAlert: false,
      totalAmount,
      thresholdAmount: SUBCONTRACTOR_LIMIT_THRESHOLD
    };
  }

  // Create the alert
  await createThresholdAlert(
    subcontractorId,
    subcontractorName,
    projectId,
    projectName,
    subcontractId,
    totalAmount,
    SUBCONTRACTOR_LIMIT_THRESHOLD
  );

  return {
    shouldCreateAlert: true,
    totalAmount,
    thresholdAmount: SUBCONTRACTOR_LIMIT_THRESHOLD
  };
};

/**
 * Create an alert for subcontractor threshold exceeded
 */
const createThresholdAlert = async (
  subcontractorId: string,
  subcontractorName: string,
  projectId: string | null,
  projectName: string,
  subcontractId: string | null,
  totalAmount: number,
  thresholdAmount: number
): Promise<void> => {
  const alertData = {
    type: 'subcontractor_limit_exceeded',
    title: 'Subcontractor Limit Exceeded',
    message: `Subcontractor ${subcontractorName} has exceeded EGP ${(thresholdAmount / 1000000).toFixed(1)}M limit in project ${projectName} with total amount of EGP ${(totalAmount / 1000000).toFixed(2)}M`,
    subcontractorId: parseInt(subcontractorId, 10) || null,
    projectId: projectId ? parseInt(projectId, 10) : null,
    subcontractId: subcontractId ? parseInt(subcontractId, 10) : null,
    totalAmount: totalAmount,
    thresholdAmount: thresholdAmount,
    isRead: false,
    isDismissed: false
  };

  try {
    await alertService.create(alertData);
    console.log('Alert created successfully for subcontractor:', subcontractorName);
  } catch (error) {
    console.error('Failed to create alert:', error);
    throw error;
  }
};

/**
 * Get existing alerts for a specific subcontractor
 */
export const getAlertsBySubcontractor = (
  subcontractorId: string | null,
  alerts: any[] // Accept both camelCase and snake_case format
): any[] => {
  if (!subcontractorId) return [];
  
  return alerts.filter(alert => {
    const alertSubcontractorId = alert.subcontractor_id || alert.subcontractorId;
    const alertType = alert.type;
    return alertSubcontractorId === subcontractorId &&
      alertType === 'subcontractor_limit_exceeded';
  });
};

export const alertCheckService = {
  calculateSubcontractorTotal,
  checkSubcontractorThreshold,
  getAlertsBySubcontractor,
  THRESHOLD: SUBCONTRACTOR_LIMIT_THRESHOLD
};
