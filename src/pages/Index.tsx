import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDocument } from "@/contexts/DocumentContext";
import { parsePDF, parseTextFile } from "@/lib/pdfParser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Key, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const { setDocumentText, setDocumentName, setApiKey, clearChat } = useDocument();
  const [file, setFile] = useState<File | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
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

      setDocumentText(text);
      setDocumentName(file.name);
      setApiKey(apiKeyInput.trim());
      clearChat();
      navigate("/chat");
    } catch (error) {
      toast({
        title: "Error processing document",
        description: error instanceof Error ? error.message : "Failed to process document",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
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
    </div>
  );
};

export default Index;
