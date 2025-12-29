import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { type InsertCaption } from "@shared/schema";

export function useCaptions() {
  return useQuery({
    queryKey: [api.captions.list.path],
    queryFn: async () => {
      const res = await fetch(api.captions.list.path);
      if (!res.ok) throw new Error("Failed to fetch captions");
      return api.captions.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateCaption() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: Omit<InsertCaption, "caption">) => {
      const res = await fetch(api.captions.generate.path, {
        method: api.captions.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "Failed to generate caption");
      }
      
      return api.captions.generate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate the list so the new caption appears in history
      queryClient.invalidateQueries({ queryKey: [api.captions.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
