import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Edit2, Save, X, Trash2 } from 'lucide-react';
import { TradeItem } from '@/types/subcontract';
import { formatCurrency } from '@/utils/currency';

interface EditableTradeItemRowProps {
  item: TradeItem;
  onUpdate: (id: string, updatedItem: Partial<TradeItem>) => void;
  onDelete: (id: string) => void;
}

export function EditableTradeItemRow({ item, onUpdate, onDelete }: EditableTradeItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    quantity: item.quantity.toString(),
    unitPrice: item.unitPrice.toString(),
    wastagePercentage: (item.wastagePercentage || 0).toString()
  });

  // Sync editData when item prop changes (after save)
  useEffect(() => {
    if (!isEditing) {
      setEditData({
        quantity: item.quantity.toString(),
        unitPrice: item.unitPrice.toString(),
        wastagePercentage: (item.wastagePercentage || 0).toString()
      });
    }
  }, [item.quantity, item.unitPrice, item.wastagePercentage, isEditing]);

  const handleSave = () => {
    const quantity = parseFloat(editData.quantity);
    const unitPrice = parseFloat(editData.unitPrice);
    const wastagePercentage = parseFloat(editData.wastagePercentage) || 0;
    
    if (quantity <= 0 || unitPrice <= 0) {
      return; // Validation failed
    }

    const total = quantity * unitPrice;

    onUpdate(item.id, {
      quantity,
      unitPrice,
      total,
      wastagePercentage
    });
    
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString(),
      wastagePercentage: (item.wastagePercentage || 0).toString()
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <Card className="p-3 border-blue-200 bg-blue-50">
        <div className="space-y-3">
          <div className="font-medium text-blue-900">{item.trade} - {item.item}</div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor={`edit-quantity-${item.id}`} className="text-sm font-medium text-blue-800">Quantity</label>
              <Input
                id={`edit-quantity-${item.id}`}
                name="quantity"
                type="number"
                value={editData.quantity}
                onChange={(e) => setEditData(prev => ({ ...prev, quantity: e.target.value }))}
                className="mt-1"
                min="0"
                step="0.01"
              />
            </div>
            
            <div>
              <label htmlFor={`edit-unitPrice-${item.id}`} className="text-sm font-medium text-blue-800">Unit Price (EGP)</label>
              <Input
                id={`edit-unitPrice-${item.id}`}
                name="unitPrice"
                type="number"
                value={editData.unitPrice}
                onChange={(e) => setEditData(prev => ({ ...prev, unitPrice: e.target.value }))}
                className="mt-1"
                min="0"
                step="0.01"
              />
            </div>
            
            <div>
              <label htmlFor={`edit-wastage-${item.id}`} className="text-sm font-medium text-blue-800">Wastage %</label>
              <Input
                id={`edit-wastage-${item.id}`}
                name="wastagePercentage"
                type="number"
                value={editData.wastagePercentage}
                onChange={(e) => setEditData(prev => ({ ...prev, wastagePercentage: e.target.value }))}
                className="mt-1"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="flex gap-2 justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCancel}
              className="text-gray-600"
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!editData.quantity || !editData.unitPrice}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
      <div className="flex-1">
        <div className="font-medium">{item.trade} - {item.item}</div>
        <div className="text-sm text-muted-foreground">
          {item.quantity} {item.unit} × {formatCurrency(item.unitPrice)}
          {(item.wastagePercentage || 0) > 0 && (
            <span className="ml-2 text-orange-600">
              (Wastage: {item.wastagePercentage}%)
            </span>
          )}
        </div>
        <div className="text-sm font-medium text-green-600">
          Total: {formatCurrency(item.total)}
        </div>
      </div>
      
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="text-blue-600 hover:text-blue-700"
          aria-label="Edit trade item"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(item.id)}
          className="text-red-600 hover:text-red-700"
          aria-label="Delete trade item"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}