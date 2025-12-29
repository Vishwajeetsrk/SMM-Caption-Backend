import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Copy, Sparkles, Clock, Hash, AlignLeft, Type } from "lucide-react";

import { useGenerateCaption, useCaptions } from "@/hooks/use-captions";
import { useToast } from "@/hooks/use-toast";
import { api } from "@shared/routes";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Schema for the form
const formSchema = z.object({
  keyword: z.string().min(1, "Enter a keyword to get started"),
  tone: z.string().min(1, "Select a tone"),
  length: z.string().min(1, "Select a length"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const { toast } = useToast();
  const generateMutation = useGenerateCaption();
  const { data: history, isLoading: isLoadingHistory } = useCaptions();
  
  const [generatedCaption, setGeneratedCaption] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keyword: "",
      tone: "Casual",
      length: "Medium",
    },
  });

  const onSubmit = (data: FormValues) => {
    generateMutation.mutate(data, {
      onSuccess: (response) => {
        setGeneratedCaption(response.caption);
        toast({
          title: "Magic happened! ✨",
          description: "Your caption is ready.",
        });
      },
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Caption copied to clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-primary/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-4"
          >
            <Sparkles className="w-8 h-8" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold gradient-text tracking-tight"
          >
            Caption Wizard
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium"
          >
            Create engaging, viral-worthy captions for your social media in seconds using advanced AI.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-primary/20 shadow-xl shadow-primary/5 overflow-hidden backdrop-blur-sm bg-white/60 dark:bg-black/40">
                <CardHeader>
                  <CardTitle>Generator Settings</CardTitle>
                  <CardDescription>Customize your perfect caption</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      
                      <FormField
                        control={form.control}
                        name="keyword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2">
                              <Hash className="w-4 h-4 text-primary" /> Keyword or Topic
                            </FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g. Sunset coffee, New product launch" 
                                className="h-12 bg-background/50 border-primary/20 focus:border-primary/50" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="tone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2">
                                <Type className="w-4 h-4 text-primary" /> Tone
                              </FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 bg-background/50">
                                    <SelectValue placeholder="Select tone" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Funny">😂 Funny</SelectItem>
                                  <SelectItem value="Serious">🤔 Serious</SelectItem>
                                  <SelectItem value="Inspirational">✨ Inspirational</SelectItem>
                                  <SelectItem value="Professional">💼 Professional</SelectItem>
                                  <SelectItem value="Casual">👋 Casual</SelectItem>
                                  <SelectItem value="Sarcastic">😏 Sarcastic</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="length"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2">
                                <AlignLeft className="w-4 h-4 text-primary" /> Length
                              </FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 bg-background/50">
                                    <SelectValue placeholder="Select length" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Short">Short</SelectItem>
                                  <SelectItem value="Medium">Medium</SelectItem>
                                  <SelectItem value="Long">Long</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <Button 
                        type="submit" 
                        disabled={generateMutation.isPending}
                        className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 rounded-xl"
                      >
                        {generateMutation.isPending ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin text-xl">✨</span> Generating...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Wand2 className="w-5 h-5" /> Generate Magic
                          </span>
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column: Results & History */}
          <div className="lg:col-span-7 space-y-8">
            
            <AnimatePresence mode="wait">
              {generatedCaption && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key="result-card"
                >
                  <Card className="border-2 border-primary/20 bg-gradient-to-br from-white to-primary/5 dark:from-black dark:to-primary/10 shadow-2xl overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        size="icon" 
                        variant="secondary" 
                        onClick={() => copyToClipboard(generatedCaption)}
                        className="h-10 w-10 rounded-full shadow-md"
                      >
                        <Copy className="w-5 h-5 text-primary" />
                      </Button>
                    </div>
                    
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-primary">
                        <Sparkles className="w-5 h-5" /> Your Result
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xl md:text-2xl font-medium leading-relaxed whitespace-pre-wrap">
                        {generatedCaption}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* History Section */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 text-muted-foreground font-semibold px-2">
                <Clock className="w-4 h-4" /> Recent Creations
              </div>
              
              <div className="space-y-3">
                {isLoadingHistory ? (
                   <div className="text-center py-10 text-muted-foreground animate-pulse">
                     Loading history...
                   </div>
                ) : history && history.length > 0 ? (
                  history.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card className="group hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer">
                        <CardContent className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-medium text-foreground/90 line-clamp-2">{item.caption}</p>
                            <div className="flex gap-2 mt-2">
                              <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                                {item.keyword}
                              </span>
                              <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                                {item.tone}
                              </span>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            onClick={() => copyToClipboard(item.caption)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12 bg-secondary/30 rounded-2xl border border-dashed border-border">
                    <p className="text-muted-foreground">No captions yet. Create your first one!</p>
                  </div>
                )}
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
