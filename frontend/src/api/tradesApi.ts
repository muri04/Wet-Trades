import { apiService } from "./apiService";
import {
  Trade,
  TradeItem,
  CreateTradeRequest,
  CreateTradeItemRequest,
} from "@/types/trade";
import {
  backendTradeToFrontend,
  backendTradeItemToFrontend,
  type BackendTrade,
  type BackendTradeItem
} from '@/shared/utils/backendTransformers';
import {
  normalizeListResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from './utils/responseNormalizer';

export interface UpdateTradeRequest extends Partial<CreateTradeRequest> {}
export interface UpdateTradeItemRequest extends Partial<CreateTradeItemRequest> {}

class TradesApi {
  private readonly endpoints = {
    trades: "/Trade",
    tradeItems: "/TradeItem",
    tradeItemsByTrade: (tradeId: string) => `/Trade/${tradeId}/Item`,
  };

  // Trade methods
  async getAllTrades(): Promise<{ items: Trade[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoints.trades);
    const normalized = normalizeListResponse<BackendTrade>(response, {
      context: 'TradesApi.getAllTrades',
    });
    return { 
      items: normalized.items.map(backendTradeToFrontend), 
      count: normalized.count 
    };
  }
  
  async getTradeById(id: string): Promise<Trade> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoints.trades}?where=${whereClause}&take=1&skip=0`
    );
    const normalized = normalizeListResponse<BackendTrade>(response, {
      context: 'TradesApi.getTradeById',
      throwOnEmpty: true,
    });
    
    if (normalized.items.length === 0) {
      throw new Error(`Trade with ID ${id} not found`);
    }
    
    return backendTradeToFrontend(normalized.items[0]);
  }
  
  async createTrade(tradeData: CreateTradeRequest | CreateTradeRequest[]): Promise<Trade[]> {
    const dataToSend = Array.isArray(tradeData) ? tradeData : [tradeData];
    const response = await apiService.post<unknown>(this.endpoints.trades, dataToSend);
    const normalized = normalizeListResponse<BackendTrade>(response, {
      context: 'TradesApi.createTrade',
    });
    return normalized.items.map(backendTradeToFrontend);
  }
  
  async updateTrade(id: string, tradeData: UpdateTradeRequest): Promise<Trade> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid trade ID: ${id}`);
    }

    const dataToSend = [{
      ID: numericId,
      name: tradeData.name,
      category: tradeData.category,
      description: tradeData.description,
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoints.trades}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'TradesApi.updateTrade',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'TradesApi.updateTrade');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      name: tradeData.name ?? "",
      category: tradeData.category ?? "",
      description: tradeData.description ?? "",
    };
  }
  
  async deleteTrade(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.trades}?IDs=${id}`);
  }

  // Trade Item methods
  async getAllTradeItems(): Promise<{ items: TradeItem[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoints.tradeItems);
    const normalized = normalizeListResponse<BackendTradeItem>(response, {
      context: 'TradesApi.getAllTradeItems',
    });
    return { 
      items: normalized.items.map(backendTradeItemToFrontend), 
      count: normalized.count 
    };
  }
  
  async getTradeItemsByTradeId(tradeId: string): Promise<{ items: TradeItem[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoints.tradeItemsByTrade(tradeId));
    const normalized = normalizeListResponse<BackendTradeItem>(response, {
      context: 'TradesApi.getTradeItemsByTradeId',
    });
    return { 
      items: normalized.items.map(backendTradeItemToFrontend), 
      count: normalized.count 
    };
  }
  
  async getTradeItemById(id: string): Promise<TradeItem> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoints.tradeItems}?where=${whereClause}&take=1&skip=0`
    );
    const normalized = normalizeListResponse<BackendTradeItem>(response, {
      context: 'TradesApi.getTradeItemById',
      throwOnEmpty: true,
    });
    
    if (normalized.items.length === 0) {
      throw new Error(`Trade item with ID ${id} not found`);
    }
    
    return backendTradeItemToFrontend(normalized.items[0]);
  }

  async createTradeItem(tradeItemData: CreateTradeItemRequest | CreateTradeItemRequest[]): Promise<TradeItem[]> {
    const dataArray = Array.isArray(tradeItemData) ? tradeItemData : [tradeItemData];
    
    const dataToSend = dataArray.map(item => {
      const parsedTradeId = item.tradeId ? parseInt(String(item.tradeId), 10) : null;
      return {
        tradeId: parsedTradeId,
        TradeId: parsedTradeId,
        name: item.name,
        Name: item.name,
        unit: item.unit || null,
        Unit: item.unit || null,
        description: item.description || null,
        Description: item.description || null,
      };
    });

    const response = await apiService.post<unknown>(this.endpoints.tradeItems, dataToSend);
    const normalized = normalizeListResponse<BackendTradeItem>(response, {
      context: 'TradesApi.createTradeItem',
    });
    return normalized.items.map(backendTradeItemToFrontend);
  }
  
  async updateTradeItem(id: string, tradeItemData: UpdateTradeItemRequest): Promise<TradeItem> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid trade item ID: ${id}`);
    }

    const parsedTradeId = tradeItemData.tradeId ? parseInt(String(tradeItemData.tradeId), 10) : null;
    
    const dataToSend = [{
      ID: numericId,
      id: numericId,
      tradeId: parsedTradeId,
      TradeId: parsedTradeId,
      name: tradeItemData.name,
      Name: tradeItemData.name,
      unit: tradeItemData.unit || null,
      Unit: tradeItemData.unit || null,
      description: tradeItemData.description || null,
      Description: tradeItemData.description || null,
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoints.tradeItems}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'TradesApi.updateTradeItem',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'TradesApi.updateTradeItem');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      tradeId: String(tradeItemData.tradeId ?? ""),
      name: tradeItemData.name ?? "",
      unit: tradeItemData.unit ?? "",
      description: tradeItemData.description ?? "",
    };
  }
  
  async deleteTradeItem(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.tradeItems}?IDs=${id}`);
  }

  async searchTradeItems(query: string): Promise<{ items: TradeItem[]; count: number }> {
    try {
      const response = await apiService.get<unknown>(
        `${this.endpoints.tradeItems}/search`,
        { q: query }
      );
      const normalized = normalizeListResponse<BackendTradeItem>(response, {
        context: 'TradesApi.searchTradeItems',
      });
      return { 
        items: normalized.items.map(backendTradeItemToFrontend), 
        count: normalized.count 
      };
    } catch {
      return { items: [], count: 0 };
    }
  }
}

export const tradesApi = new TradesApi();
