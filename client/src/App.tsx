import { Switch, Route, Link } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "./lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, History } from "lucide-react";
import type { Caption } from "@shared/schema";

function Home() {
  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <Card className="border-dashed border-2">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">AI Instagram Caption Generator</CardTitle>
          <p className="text-muted-foreground">Create Instagram captions using AI in seconds.</p>
        </CardHeader>
        <CardContent>
          <Link href="/newpage">
            <Button size="lg" className="w-full sm:w-auto">Open Caption Generator</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function NewPage() {
  const [keyword, setKeyword] = useState("");
  const [tone, setTone] = useState("funny");
  const { toast } = useToast();

  const { data: recentCaptions } = useQuery<Caption[]>({
    queryKey: ["/api/captions"],
  });

  const mutation = useMutation({
    mutationFn: async (data: { keyword: string; tone: string }) => {
      const res = await apiRequest("POST", "/api/generate-caption", data);
      return res.json() as Promise<{ caption: string }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/captions"] });
      toast({ title: "Success", description: "Caption generated successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Caption copied to clipboard!" });
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            AI Instagram Caption Generator
          </CardTitle>
          <p className="text-muted-foreground">Enter a keyword or theme and get Instagram captions instantly.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Input 
              placeholder="Enter keyword/theme..." 
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="flex-1"
            />
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="funny">Funny</SelectItem>
                <SelectItem value="motivational">Motivational</SelectItem>
                <SelectItem value="romantic">Romantic</SelectItem>
                <SelectItem value="cute">Cute</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={() => mutation.mutate({ keyword, tone })}
              disabled={mutation.isPending || !keyword}
              className="w-full md:w-auto"
            >
              {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Generate Caption
            </Button>
          </div>

          {mutation.data?.caption && (
            <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="p-6 bg-muted rounded-lg border min-h-[100px] whitespace-pre-wrap leading-relaxed">
                {mutation.data.caption}
              </div>
              <Button 
                variant="outline" 
                onClick={() => copyToClipboard(mutation.data.caption)}
                className="w-full sm:w-auto"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Caption
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {recentCaptions && recentCaptions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xl font-semibold">
            <History className="h-5 w-5" />
            <h3>Recent Captions</h3>
          </div>
          <div className="grid gap-4">
            {recentCaptions.map((cap) => (
              <Card key={cap.id} className="hover-elevate">
                <CardContent className="p-4 flex justify-between items-start gap-4">
                  <div className="space-y-1 overflow-hidden">
                    <p className="text-sm font-medium text-primary">#{cap.keyword} • {cap.tone}</p>
                    <p className="text-sm line-clamp-2 text-muted-foreground">{cap.caption}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => copyToClipboard(cap.caption)}
                    className="shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/newpage" component={NewPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
