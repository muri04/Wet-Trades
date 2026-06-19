
import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Search, Edit2, Settings } from 'lucide-react';
import { TradeItem } from '@/types/subcontract';
import { Trade } from '@/types/trade';
import { TradeItem as TradeItemType } from '@/types/trade';
import { EditableTradeItemRow } from './EditableTradeItemRow';
import { TradeEditModal } from './TradeEditModal';
import { TradeItemEditModal } from './TradeItemEditModal';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/utils/currency';

interface TradeItemFormProps {
  selectedItems: TradeItem[];
  onItemsChange: (items: TradeItem[]) => void;
  trades: Trade[];
  tradeItems: TradeItemType[];
}

export function TradeItemForm({ selectedItems, onItemsChange, trades, tradeItems }: TradeItemFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    trade: '',
    item: '',
    quantity: '',
    unitPrice: '',
    wastagePercentage: '0'
  });
  const [tradeSearch, setTradeSearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  
  // Edit modal states
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [editingTradeItem, setEditingTradeItem] = useState<TradeItemType | null>(null);
  const [showTradeEditModal, setShowTradeEditModal] = useState(false);
  const [showTradeItemEditModal, setShowTradeItemEditModal] = useState(false);

  const getTradeItems = (tradeId: string) => {
    // Return empty array silently if no trade is selected
    if (!tradeId) {
      return [];
    }
    return tradeItems?.filter(item => String(item.tradeId) === String(tradeId)) || [];
  };

  const getSelectedTradeItem = () => {
    if (!formData.trade || !formData.item) return null;
    return tradeItems?.find(item => item.tradeId === formData.trade && item.name === formData.item) || null;
  };

  const filteredTrades = useMemo(() => {
    if (!tradeSearch.trim()) return trades || [];
    const tokens = tradeSearch.toLowerCase().split(/\s+/).filter(Boolean);
    return (trades || []).filter(t => tokens.every(tok => (t.name || '').toLowerCase().includes(tok)));
  }, [trades, tradeSearch]);

  const filteredItems = useMemo(() => {
    const items = getTradeItems(formData.trade);
    if (!itemSearch.trim()) return items;
    const tokens = itemSearch.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(it => tokens.every(tok => `${it.name} ${it.unit || ''}`.toLowerCase().includes(tok)));
  }, [formData.trade, itemSearch, tradeItems]);

  const handleAddItem = () => {
    const selectedTradeItem = getSelectedTradeItem();
    const selectedTrade = trades?.find(t => t.id === formData.trade);
    
    const quantity = parseFloat(formData.quantity);
    const unitPrice = parseFloat(formData.unitPrice);
    const wastagePercentage = parseFloat(formData.wastagePercentage) || 0;
    
    if (!selectedTradeItem || !selectedTrade || quantity <= 0 || unitPrice <= 0) {
      return;
    }

    const total = quantity * unitPrice; // Total without wastage

    const newItem: TradeItem = {
      id: `${selectedTradeItem.id}-${Date.now()}`, // Unique UI key for React reconciliation
      tradeItemId: selectedTradeItem.id,           // Actual TradeItem table ID for API payloads
      trade: selectedTrade.name,
      item: selectedTradeItem.name,
      unit: selectedTradeItem.unit || '',
      quantity: quantity,
      unitPrice: unitPrice,
      total: total,
      wastagePercentage: wastagePercentage
    };

    console.log('=== ADDING TRADE ITEM ===');
    console.log('Selected Trade:', selectedTrade);
    console.log('Selected TradeItem:', selectedTradeItem);
    console.log('New Item:', newItem);

    onItemsChange([...(selectedItems || []), newItem]);
    
    // Reset form
    setFormData({
      trade: '',
      item: '',
      quantity: '',
      unitPrice: '',
      wastagePercentage: '0'
    });
  };

  const handleRemoveItem = (id: string) => {
    onItemsChange((selectedItems || []).filter(item => item.id !== id));
  };

  const handleUpdateItem = (id: string, updatedData: Partial<TradeItem>) => {
    const updatedItems = (selectedItems || []).map(item => 
      item.id === id ? { ...item, ...updatedData } : item
    );
    onItemsChange(updatedItems);
    
    toast({
      title: "Item Updated",
      description: "Trade item has been updated successfully.",
    });
  };

  const handleEditTrade = (trade: Trade) => {
    setEditingTrade(trade);
    setShowTradeEditModal(true);
  };

  const handleEditTradeItem = (tradeItem: TradeItemType) => {
    setEditingTradeItem(tradeItem);
    setShowTradeItemEditModal(true);
  };

  const handleTradeUpdated = (updatedTrade: Trade) => {
    // The trade will be updated in the parent component's data context
    // This will automatically refresh the trades list
    toast({
      title: "Trade Updated",
      description: "Trade has been updated successfully.",
    });
  };

  const handleTradeItemUpdated = (updatedTradeItem: TradeItemType) => {
    // The trade item will be updated in the parent component's data context
    // This will automatically refresh the trade items list
    toast({
      title: "Trade Item Updated", 
      description: "Trade item has been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Trade Item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="trade-search">Trade</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="trade-search"
                  name="trade-search"
                  placeholder="Type to filter trades..."
                  value={tradeSearch}
                  onChange={(e) => setTradeSearch(e.target.value)}
                  className="pl-9"
                  aria-label="Search trades"
                />
              </div>
              <Select 
                value={formData.trade} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, trade: value, item: '' }))}
              >
                <SelectTrigger id="trade-select" aria-label="Select trade">
                  <SelectValue placeholder="Select trade" />
                </SelectTrigger>
                <SelectContent>
                  {filteredTrades.map(trade => (
                    <SelectItem key={trade.id} value={trade.id}>
                      <div className="flex items-center justify-between w-full">
                        <span className="flex-1">{trade.name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleEditTrade(trade);
                          }}
                          className="h-6 w-6 p-0 ml-2 text-blue-600 hover:text-blue-700"
                          aria-label={`Edit trade ${trade.name}`}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </SelectItem>
                  ))}
                  {filteredTrades.length === 0 && tradeSearch && (
                    <div className="px-2 py-3 text-sm text-muted-foreground">No trades found</div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="item-search">Item</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="item-search"
                  name="item-search"
                  placeholder="Type to filter items..."
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  className="pl-9"
                  disabled={!formData.trade}
                  aria-label="Search items"
                />
              </div>
              <Select 
                value={formData.item} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, item: value }))}
                disabled={!formData.trade}
              >
                <SelectTrigger id="item-select" aria-label="Select item">
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {filteredItems.map(item => (
                    <SelectItem key={item.id} value={item.name}>
                      <div className="flex items-center justify-between w-full">
                        <span className="flex-1">{item.name} ({item.unit})</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleEditTradeItem(item);
                          }}
                          className="h-6 w-6 p-0 ml-2 text-blue-600 hover:text-blue-700"
                          aria-label={`Edit item ${item.name}`}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </SelectItem>
                  ))}
                  {filteredItems.length === 0 && itemSearch && (
                    <div className="px-2 py-3 text-sm text-muted-foreground">No items found</div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="trade-item-quantity">Quantity</Label>
              <Input
                id="trade-item-quantity"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                placeholder="Enter quantity"
              />
            </div>

            <div>
              <Label htmlFor="trade-item-unitPrice">Unit Price (EGP)</Label>
              <Input
                id="trade-item-unitPrice"
                name="unitPrice"
                type="number"
                value={formData.unitPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                placeholder="Enter unit price"
              />
            </div>

            <div>
              <Label htmlFor="trade-item-wastage">Wastage %</Label>
              <Input
                id="trade-item-wastage"
                name="wastagePercentage"
                type="number"
                value={formData.wastagePercentage}
                onChange={(e) => setFormData(prev => ({ ...prev, wastagePercentage: e.target.value }))}
                placeholder="Enter wastage percentage"
                min="0"
              />
            </div>
          </div>

          <Button 
            onClick={handleAddItem} 
            className="w-full"
            disabled={!formData.trade || !formData.item || !formData.quantity || !formData.unitPrice}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </CardContent>
      </Card>

      {/* Selected Items List */}
      {(selectedItems || []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Selected Items ({(selectedItems || []).length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(selectedItems || []).map((item) => (
                <EditableTradeItemRow
                  key={item.id}
                  item={item}
                  onUpdate={handleUpdateItem}
                  onDelete={handleRemoveItem}
                />
              ))}
            </div>
            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-lg font-bold text-green-800">
                Contract Total: {formatCurrency((selectedItems || []).reduce((sum, item) => sum + item.total, 0))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Modals */}
      <TradeEditModal
        trade={editingTrade}
        isOpen={showTradeEditModal}
        onClose={() => {
          setShowTradeEditModal(false);
          setEditingTrade(null);
        }}
        onTradeUpdated={handleTradeUpdated}
      />

      <TradeItemEditModal
        tradeItem={editingTradeItem}
        isOpen={showTradeItemEditModal}
        onClose={() => {
          setShowTradeItemEditModal(false);
          setEditingTradeItem(null);
        }}
        onTradeItemUpdated={handleTradeItemUpdated}
      />
    </div>
  );
}
