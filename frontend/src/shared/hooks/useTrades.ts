import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tradeService } from "@/services";
import { TradeFormData } from "@/types/trade";
import { useToast } from "@/hooks/use-toast";
import { tradesApi } from "@/api/tradesApi";
import { deleteConfirmationService } from "@/shared/contexts/DeleteConfirmationContext";

export function useTrades() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: tradesData,
    refetch: refetchTrades,
    isLoading: tradesLoading,
  } = useQuery({
    queryKey: ["trades"],
    queryFn: () => tradeService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // list data comes from /api/app/bootstrap via DataContext
  });

  const addTrade = async (data: TradeFormData): Promise<void> => {
    try {
      await tradeService.create({
        name: data.name,
        category: data.category,
        description: data.description,
      });
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Trade created successfully",
      });
    } catch (error) {
      console.error("Error adding trade:", error);
      toast({
        title: "Error",
        description: "Failed to add trade",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateTrade = async (
    id: string,
    data: TradeFormData
  ): Promise<void> => {
    try {
      await tradeService.update(id, {
        name: data.name,
        category: data.category,
        description: data.description,
      });
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Trade updated successfully",
      });
    } catch (error) {
      console.error("Error updating trade:", error);
      toast({
        title: "Error",
        description: "Failed to update trade",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteTrade = async (id: string): Promise<void> => {
    try {
      const result = await tradeService.delete(id);
      
      if (result.success) {
        await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
        toast({
          title: "Success",
          description: result.message || "Trade deleted successfully",
        });
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to delete trade",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error deleting trade:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete trade";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw error;
    }
  };

  const bulkDeleteTrades = async (ids: string[]): Promise<void> => {
    // Confirm bulk deletion before proceeding
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Multiple Trades",
      message: `Are you sure you want to delete ${ids.length} trades? This action cannot be undone!`
    });
    
    if (!confirmed) {
      
      return;
    }

    try {
      // For bulk operations, call API directly to avoid individual confirmations
      const results = await Promise.allSettled(ids.map(async (id) => {
        try {
          await tradesApi.deleteTrade(id);
          return { success: true, id };
        } catch (error: any) {
          console.error(`Failed to delete trade ${id}:`, error);
          return { 
            success: false, 
            id, 
            error: error?.response?.data?.message || error?.message || "Delete failed" 
          };
        }
      }));

      const successful = results.filter(r => r.status === 'fulfilled' && (r.value as any).success).length;
      const failed = results.length - successful;

      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });

      if (failed === 0) {
        toast({
          title: "Success", 
          description: `All ${successful} trades deleted successfully`,
        });
      } else if (successful === 0) {
        toast({
          title: "Error",
          description: `Failed to delete ${failed} trades`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Partial Success",
          description: `${successful} trades deleted, ${failed} failed`,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error bulk deleting trades:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete trades";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw error;
    }
  };

  return {
    trades: (tradesData?.items || []).map((t) => ({
      ...t,
    })),
    count: tradesData?.count || 0,
    addTrade,
    updateTrade,
    deleteTrade,
    bulkDeleteTrades,
    isLoading: tradesLoading,
  };
}
