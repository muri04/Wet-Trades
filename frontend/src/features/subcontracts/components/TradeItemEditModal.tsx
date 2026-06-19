import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TradeItem } from '@/types/trade';
import { tradeItemService } from '@/services';
import { useTradeItems } from '@/hooks/useTradeItems';
import { useToast } from '@/hooks/use-toast';

interface TradeItemEditModalProps {
  tradeItem: TradeItem | null;
  isOpen: boolean;
  onClose: () => void;
  onTradeItemUpdated: (updatedTradeItem: TradeItem) => void;
}

export function TradeItemEditModal({ tradeItem, isOpen, onClose, onTradeItemUpdated }: TradeItemEditModalProps) {
  const { toast } = useToast();
  const { updateTradeItem } = useTradeItems();
  const [formData, setFormData] = useState({
    name: '',
    unit: '',
    description: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (tradeItem) {
      setFormData({
        name: tradeItem.name || '',
        unit: tradeItem.unit || '',
        description: tradeItem.description || ''
      });
    }
  }, [tradeItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeItem) return;

    setIsLoading(true);
    try {
      await updateTradeItem(tradeItem.id, {
        tradeId: tradeItem.tradeId,
        name: formData.name,
        unit: formData.unit,
        description: formData.description
      });

      onTradeItemUpdated({ ...tradeItem, ...formData });
      toast({
        title: "Trade Item Updated",
        description: "Trade item details have been updated successfully.",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update trade item. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Trade Item</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Item Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter item name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input
              id="unit"
              value={formData.unit}
              onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
              placeholder="Enter unit (e.g., m², kg, pcs)"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter item description"
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !formData.name || !formData.unit}
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}