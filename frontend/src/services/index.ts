// ============= Service Exports =============
// All services that interact with the Backend API

// New REST API services
export { projectService } from './newProjectService';
export { 
  subcontractService, 
  subcontractorService, 
  subcontractTradeItemService, 
  subcontractResponsibilityService 
} from './newSubcontractService';
export { responsibilityService } from './newResponsibilityService';
export { tradeService, tradeItemService } from './newTradeService';

export { AuthService } from './newAuthService';
export { estimateService } from './estimateService';

// Legacy services (keeping for compatibility)
export { default as ApiService } from './apiService';

// ============= Type Re-exports =============
export type { 
  Subcontract,
  CreateSubcontractRequest,
  SubcontractTradeItemDB as SubcontractTradeItem,
  SubcontractResponsibilityDB as SubcontractResponsibility
} from '@/types/subcontract';

export type { 
  Subcontractor,
  CreateSubcontractorRequest 
} from '@/types/subcontractor';

export type { 
  Project,
  CreateProjectRequest 
} from '@/types/project';

export type { 
  Trade,
  TradeItem,
  CreateTradeRequest,
  CreateTradeItemRequest 
} from '@/types/trade';

export type { 
  Responsibility,
  CreateResponsibilityRequest 
} from '@/types/responsibility';
