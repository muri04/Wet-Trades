import { useQuery, useQueryClient } from '@tanstack/react-query';
import { tradeItemService } from '@/services';
import { TradeItemFormData } from '@/types/trade';
import { useToast } from '@/hooks/use-toast';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';
import { tradesApi } from '@/api/tradesApi';

export function useTradeItems() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tradeItemsData, refetch: refetchTradeItems, isLoading: tradeItemsLoading } = useQuery({
    queryKey: ['trade-items'],
    queryFn: () => tradeItemService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // list data comes from /api/app/bootstrap via DataContext
  });

  const addTradeItem = async (data: TradeItemFormData): Promise<void> => {
    try {
      
      
      // Validate tradeId is provided
      if (!data.tradeId || data.tradeId.trim() === '') {
        throw new Error('Trade ID is required');
      }
      
      const result = await tradeItemService.create({
        tradeId: data.tradeId,
        name: data.name,
        unit: data.unit,
        description: data.description || ''
      });
      
      
      
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Trade item created successfully",
      });
    } catch (error) {
      console.error('Error adding trade item:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add trade item",
        variant: "destructive"
      });
      throw error;
    }
  };

  const updateTradeItem = async (id: string, data: TradeItemFormData): Promise<void> => {
    try {
      await tradeItemService.update(id, {
        tradeId: data.tradeId,
        name: data.name,
        unit: data.unit,
        description: data.description || ''
      });
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Trade item updated successfully",
      });
    } catch (error) {
      console.error('Error updating trade item:', error);
      toast({
        title: "Error",
        description: "Failed to update trade item",
        variant: "destructive"
      });
      throw error;
    }
  };

  const deleteTradeItem = async (id: string): Promise<void> => {
    try {
      const result = await tradeItemService.delete(id);
      
      if (result.success) {
        await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
        toast({
          title: "Success",
          description: result.message || "Trade item deleted successfully",
        });
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to delete trade item",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Error deleting trade item:', error);
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete trade item";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
      throw error;
    }
  };

  const bulkDeleteTradeItems = async (ids: string[]): Promise<void> => {
    // Confirm bulk deletion before proceeding
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Multiple Trade Items",
      message: `Are you sure you want to delete ${ids.length} trade items? This action cannot be undone!`
    });
    
    if (!confirmed) {
      
      return;
    }

    try {
      // For bulk operations, call API directly to avoid individual confirmations
      await Promise.all(ids.map(id => tradesApi.deleteTradeItem(id)));

      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: `${ids.length} trade items deleted successfully`,
      });
    } catch (error) {
      console.error('Error bulk deleting trade items:', error);
      toast({
        title: "Error",
        description: "Failed to delete trade items",
        variant: "destructive"
      });
      throw error;
    }
  };

  const mappedItems = (tradeItemsData?.items || []).map(ti => ({
    id: ti.id,
    name: ti.name,
    unit: ti.unit,
    description: ti.description || '',
    tradeId: ti.tradeId || ''
  }));

  return {
    tradeItems: mappedItems,
    count: tradeItemsData?.count || 0,
    addTradeItem,
    updateTradeItem,
    deleteTradeItem,
    bulkDeleteTradeItems,
    isLoading: tradeItemsLoading
  };
}