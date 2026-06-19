import { apiService } from './apiService';

// ─── DTO types (mirror backend BffService DTOs) ───────────────────────────

export interface BootstrapProject {
  id: number;
  name: string;
  code: string;
  location: string;
}

export interface BootstrapSubcontractor {
  id: number;
  companyName: string;
  status: string;
  representativeName?: string;
  commercialRegistration?: string;
  taxCardNo?: string;
  email?: string;
  phone?: string;
  secondaryPhone?: string;
}


export interface BootstrapTrade {
  id: number;
  name: string;
  category: string;
  description?: string;
}

export interface BootstrapTradeItem {
  id: number;
  tradeId: number | null;
  name: string;
  unit?: string;
  description?: string;
}

export interface BootstrapResponsibility {
  id: number;
  name: string;
  category?: string;
  description?: string;
}

export interface BootstrapData {
  projects: BootstrapProject[];
  subcontractors: BootstrapSubcontractor[];
  trades: BootstrapTrade[];
  tradeItems: BootstrapTradeItem[];
  responsibilities: BootstrapResponsibility[];
  generatedAt: string;
}

// ─── API client ───────────────────────────────────────────────────────────

class BootstrapApi {
  private readonly endpoint = '/api/app/bootstrap';

  async getBootstrap(): Promise<BootstrapData> {
    const response = await apiService.get<BootstrapData>(this.endpoint);
    // The BFF returns the DTO directly (not wrapped in a data array)
    const payload = (response as unknown as { data?: BootstrapData }) ;
    return payload.data ?? (response as unknown as BootstrapData);
  }
}

export const bootstrapApi = new BootstrapApi();
