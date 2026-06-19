import { BaseService } from './base/BaseService';
import { apiService } from './apiService';
import { TradeItem, TradeItemInsert, TradeItemUpdate } from './types';

export class TradeItemService extends BaseService<TradeItem, TradeItemInsert, TradeItemUpdate> {
  constructor() {
    super('trade-items');
  }

  async getByTradeId(tradeId: string): Promise<TradeItem[]> {
    const response = await apiService.get<{ data: TradeItem[] }>(`trade-items/by-trade/${tradeId}`);
    console.log(`TradeItemService: fetched ${response.data?.length || 0} items for trade ${tradeId} from API`);
    return response.data || [];
  }
}

export const tradeItemService = new TradeItemService();