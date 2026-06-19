import {
  tradesApi,
  UpdateTradeRequest,
  UpdateTradeItemRequest,
} from "@/api/tradesApi";
import {
  Trade,
  TradeItem,
  CreateTradeRequest,
  CreateTradeItemRequest,
} from "@/types/trade";
import { deleteConfirmationService } from "@/shared/contexts/DeleteConfirmationContext";
import { logger } from "@/shared/utils/logger";

export class TradeService {
  async getAll(): Promise<{ items: Trade[]; count: number }> {
    const response = await tradesApi.getAllTrades();
    return { items: response.items, count: response.count };
  }

  async getById(id: string): Promise<Trade> {
    const trade = await tradesApi.getTradeById(id);
    return trade;
  }

  async create(
    item: CreateTradeRequest | CreateTradeRequest[]
  ): Promise<Trade[]> {
    const trade = await tradesApi.createTrade(item);
    return trade;
  }

  async update(id: string, data: UpdateTradeRequest): Promise<Trade> {
    if (!id || !data) {
      throw new Error("Missing required update parameters");
    }

    logger.debug("Updating trade", { context: "TradeService.update", id, data });

    const updatedTrade = await tradesApi.updateTrade(id, {
      name: data.name,
      category: data.category,
      description: data.description,
    });

    logger.debug("Trade updated successfully", { context: "TradeService", id });

    return updatedTrade;
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Trade",
      message: "Are you sure you want to delete this trade? This action cannot be undone!"
    });
    
    if (!confirmed) {
      logger.debug("Trade deletion cancelled by user", { context: "TradeService", id });
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await tradesApi.deleteTrade(id);
      logger.debug("Trade deleted successfully", { context: "TradeService", id });
      return { success: true, message: "Trade deleted successfully" };
    } catch (error: any) {
      logger.error("Failed to delete trade", error, { context: "TradeService.delete", id });
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete trade";
      return { success: false, message: errorMessage };
    }
  }
}

export class TradeItemService {
  async getAll(): Promise<{ items: TradeItem[]; count: number }> {
    return tradesApi.getAllTradeItems();
  }

  async getById(id: string): Promise<TradeItem> {
    return tradesApi.getTradeItemById(id);
  }

  async getByTradeId(tradeId: string): Promise<TradeItem[]> {
    const response = await tradesApi.getTradeItemsByTradeId(tradeId);
    return response.items;
  }

  async create(item: CreateTradeItemRequest): Promise<TradeItem[]> {
    logger.debug("Creating trade item", { context: "TradeItemService.create", item });
    const result = await tradesApi.createTradeItem(item);
    logger.debug("Trade item created", { context: "TradeItemService", count: result.length });
    return result;
  }

  async update(id: string, data: UpdateTradeItemRequest): Promise<TradeItem> {
    if (!id || !data) {
      throw new Error("Missing required update parameters");
    }

    logger.debug("Updating trade item", { context: "TradeItemService.update", id, data });

    const updatedTradeItem = await tradesApi.updateTradeItem(id, {
      tradeId: data.tradeId,
      name: data.name,
      unit: data.unit,
      description: data.description,
    });

    logger.debug("Trade item updated successfully", { context: "TradeItemService", id });

    return updatedTradeItem;
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Trade Item",
      message: "Are you sure you want to delete this trade item? This action cannot be undone!"
    });
    
    if (!confirmed) {
      logger.debug("Trade item deletion cancelled by user", { context: "TradeItemService", id });
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await tradesApi.deleteTradeItem(id);
      logger.debug("Trade item deleted successfully", { context: "TradeItemService", id });
      return { success: true, message: "Trade item deleted successfully" };
    } catch (error: any) {
      logger.error("Failed to delete trade item", error, { context: "TradeItemService.delete", id });
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete trade item";
      return { success: false, message: errorMessage };
    }
  }
}

export const tradeService = new TradeService();
export const tradeItemService = new TradeItemService();
