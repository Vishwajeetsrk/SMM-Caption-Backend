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
      <Card className="border-dashed border-2 hover:border-primary transition-colors">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">AI Instagram Caption Generator</CardTitle>
          <p className="text-muted-foreground">Create Instagram captions using AI in seconds.</p>
        </CardHeader>
        <CardContent>
          <Link href="/newpage">
            <Button size="lg" className="w-full sm:w-auto font-semibold">Open Caption Generator</Button>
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
      // Pointing to /generate-caption as per the user's snippet requirement
      const res = await apiRequest("POST", "/generate-caption", data);
      return res.json() as Promise<{ caption: string }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/captions"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const copyToClipboard = (text: string) => {
    if (!text) {
      toast({ title: "No caption", description: "Nothing to copy!", variant: "destructive" });
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied!", description: "Caption copied to clipboard." });
    });
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl space-y-8">
      <Card className="shadow-2xl border-none ring-1 ring-border/50">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-4xl font-black tracking-tight bg-gradient-to-br from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent italic">
            AI Instagram Caption Generator
          </CardTitle>
          <p className="text-muted-foreground mt-2 font-medium">Enter a keyword or theme and get Instagram captions instantly.</p>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-semibold px-1">Keyword / Theme</label>
              <Input 
                id="keyword"
                placeholder="Enter keyword/theme..." 
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="h-11 text-base shadow-sm"
              />
            </div>
            <div className="w-full md:w-[180px] space-y-2">
              <label className="text-sm font-semibold px-1">Tone</label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger id="tone" className="h-11 font-medium shadow-sm">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="funny">Funny</SelectItem>
                  <SelectItem value="motivational">Motivational</SelectItem>
                  <SelectItem value="romantic">Romantic</SelectItem>
                  <SelectItem value="cute">Cute</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              data-testid="button-generate"
              onClick={() => mutation.mutate({ keyword, tone })}
              disabled={mutation.isPending || !keyword.trim()}
              className="h-11 px-8 font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Generate Caption
            </Button>
          </div>

          <div className="mt-8 space-y-4">
            <div 
              id="output"
              className="p-8 bg-secondary/30 rounded-xl border-2 border-dashed border-border/50 min-h-[120px] whitespace-pre-wrap leading-relaxed text-lg font-medium relative group"
            >
              {mutation.isPending ? (
                <div className="flex items-center justify-center h-full text-muted-foreground animate-pulse">
                  Generating your viral caption...
                </div>
              ) : mutation.data?.caption || "Your generated caption will appear here..."}
            </div>
            
            <Button 
              id="copyBtn"
              variant="default" 
              size="lg"
              onClick={() => copyToClipboard(mutation.data?.caption || "")}
              disabled={!mutation.data?.caption}
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold shadow-lg shadow-green-900/20 transition-all active:scale-95"
            >
              <Copy className="mr-2 h-5 w-5" />
              Copy Caption
            </Button>
          </div>
        </CardContent>
      </Card>

      {recentCaptions && recentCaptions.length > 0 && (
        <div className="space-y-4 animate-in fade-in duration-700">
          <div className="flex items-center gap-2 text-xl font-bold px-2">
            <History className="h-5 w-5 text-primary" />
            <h3>History</h3>
          </div>
          <div className="grid gap-4">
            {recentCaptions.map((cap) => (
              <Card key={cap.id} className="hover-elevate group transition-all">
                <CardContent className="p-5 flex justify-between items-center gap-6">
                  <div className="space-y-2 overflow-hidden flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-widest px-2 py-0.5 bg-primary/10 text-primary rounded-full">#{cap.keyword}</span>
                      <span className="text-xs font-bold text-muted-foreground italic">• {cap.tone}</span>
                    </div>
                    <p className="text-sm font-medium line-clamp-2 text-foreground/80 italic leading-relaxed">"{cap.caption}"</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => copyToClipboard(cap.caption)}
                    className="shrink-0 hover:bg-primary hover:text-white transition-colors"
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
