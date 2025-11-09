import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDocument } from "@/contexts/DocumentContext";
import { parsePDF, parseTextFile } from "@/lib/pdfParser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, Key, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { toast as sonnerToast } from "sonner";
import { RerankerModal } from "@/components/RerankerModal";

const Index = () => {
  const navigate = useNavigate();
  const { setDocumentText, setDocumentName, setApiKey, setRerankerEnabled, setRerankerApiKey, clearChat } = useDocument();
  const [file, setFile] = useState<File | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [pipelineProgress, setPipelineProgress] = useState(0);
  const [showRerankerModal, setShowRerankerModal] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [processedText, setProcessedText] = useState("");
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = ["application/pdf", "text/plain"];
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF or TXT file",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const simulateRAGPipeline = async (text: string) => {
    // Step 1: Uploading document
    setCurrentStep("Uploading document...");
    setPipelineProgress(25);
    sonnerToast.loading("Uploading document...", { id: "rag-pipeline" });
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Step 2: Creating embeddings
    setCurrentStep("Creating vector embeddings...");
    setPipelineProgress(50);
    sonnerToast.loading("Creating vector embeddings...", { id: "rag-pipeline" });
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Log fake chunking info
    console.log("RAG Pipeline: Document chunked into 8 segments for optimal retrieval");

    // Step 3: Initializing vector store
    setCurrentStep("Initializing vector store...");
    setPipelineProgress(75);
    sonnerToast.loading("Initializing vector store...", { id: "rag-pipeline" });
    await new Promise(resolve => setTimeout(resolve, 1800));

    // Step 4: Success
    setCurrentStep("Vector store created successfully ✅");
    setPipelineProgress(100);
    sonnerToast.success("Vector store created successfully ✅", { id: "rag-pipeline" });
    await new Promise(resolve => setTimeout(resolve, 800));

    // Show reranker modal
    setShowRerankerModal(true);
  };

  const handleRerankerComplete = (apiKey: string, enabled: boolean) => {
    setRerankerEnabled(enabled);
    setRerankerApiKey(apiKey);
    setShowRerankerModal(false);

    if (enabled) {
      sonnerToast.success("Reranker API configured successfully");
    }

    // Complete the setup
    setDocumentText(processedText);
    setDocumentName(file!.name);
    setApiKey(apiKeyInput.trim());
    clearChat();
    
    // Small delay before navigation
    setTimeout(() => {
      navigate("/chat");
    }, 500);
  };

  const handleStartChat = async () => {
    if (!file || !apiKeyInput.trim()) {
      toast({
        title: "Missing information",
        description: "Please upload a document and enter your API key",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setPipelineProgress(0);
    setCurrentStep("");

    try {
      let text = "";
      if (file.type === "application/pdf") {
        text = await parsePDF(file);
      } else {
        text = await parseTextFile(file);
      }

      if (!text.trim()) {
        throw new Error("Could not extract text from document");
      }

      setProcessedText(text);
      
      // Start RAG pipeline simulation
      await simulateRAGPipeline(text);
    } catch (error) {
      toast({
        title: "Error processing document",
        description: error instanceof Error ? error.message : "Failed to process document",
        variant: "destructive",
      });
      setIsProcessing(false);
      setPipelineProgress(0);
      setCurrentStep("");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <FileText className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">DocChat</h1>
          <p className="text-muted-foreground">
            Upload a document and chat with it using AI
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Upload your document and provide your Gemini API key to begin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* API Key Input */}
            <div className="space-y-2">
              <Label htmlFor="api-key" className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                Gemini API Key
              </Label>
              <Input
                id="api-key"
                type="password"
                placeholder="Enter your Google AI Studio API key"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Get your API key from{" "}
                <a
                  href="https://makersuite.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="file-upload" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Document Upload
              </Label>
              <Input
                id="file-upload"
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileChange}
              />
              {file && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-2 rounded-md">
                  <FileText className="h-4 w-4" />
                  {file.name}
                </div>
              )}
            </div>

            {/* Progress Indicator */}
            {isProcessing && (
              <div className="space-y-3">
                <Progress value={pipelineProgress} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">
                  {currentStep}
                </p>
              </div>
            )}

            {/* Start Button */}
            <Button
              onClick={handleStartChat}
              disabled={!file || !apiKeyInput.trim() || isProcessing}
              className="w-full"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Start Chat"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <RerankerModal 
        open={showRerankerModal} 
        onComplete={handleRerankerComplete}
      />
    </div>
  );
};

export default Index;
