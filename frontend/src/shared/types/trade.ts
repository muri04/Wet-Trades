// ============= Trade Types =============
// Matches Backend C# Trade model

export interface Trade {
  id: string;
  name: string;
  category: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============= TradeItem Types =============
// Matches Backend C# TradeItem model
// Backend: tradeId (int?), name (string), unit (string?), description (string?)

export interface TradeItem {
  id: string;
  tradeId: string; // Backend: int? - can be empty string if null
  name: string;
  unit: string; // Backend: string? - can be empty string if null
  description: string; // Backend: string? - can be empty string if null
  createdAt?: string;
  updatedAt?: string;
}

// ============= Request Types =============

export interface CreateTradeRequest {
  name: string;
  category: string;
  description: string;
}

export interface UpdateTradeRequest extends Partial<CreateTradeRequest> {}

export interface CreateTradeItemRequest {
  tradeId: string | number; // Can be string for frontend, converted to int for backend
  name: string;
  unit: string;
  description?: string; // Optional to match backend nullable field
}

export interface UpdateTradeItemRequest extends Partial<CreateTradeItemRequest> {}

// ============= Form Data Types =============

export interface TradeFormData {
  name: string;
  category: string;
  description: string;
}

export interface TradeItemFormData {
  tradeId: string;
  name: string;
  unit: string;
  description?: string; // Optional to match backend nullable field
}

// ============= Search & Filter Types =============

export interface TradeSearchFilters {
  name: string;
  category: string;
  description: string;
}

export interface TradeItemSearchFilters {
  name: string;
  tradeId: string;
  unit: string;
}
