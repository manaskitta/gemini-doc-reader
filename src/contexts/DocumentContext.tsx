import { createContext, useContext, useState, ReactNode } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface DocumentContextType {
  documentText: string;
  documentName: string;
  apiKey: string;
  messages: Message[];
  rerankerEnabled: boolean;
  rerankerApiKey: string;
  setDocumentText: (text: string) => void;
  setDocumentName: (name: string) => void;
  setApiKey: (key: string) => void;
  setRerankerEnabled: (enabled: boolean) => void;
  setRerankerApiKey: (key: string) => void;
  addMessage: (message: Message) => void;
  clearChat: () => void;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export const DocumentProvider = ({ children }: { children: ReactNode }) => {
  const [documentText, setDocumentText] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [rerankerEnabled, setRerankerEnabled] = useState(false);
  const [rerankerApiKey, setRerankerApiKey] = useState("");

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <DocumentContext.Provider
      value={{
        documentText,
        documentName,
        apiKey,
        messages,
        rerankerEnabled,
        rerankerApiKey,
        setDocumentText,
        setDocumentName,
        setApiKey,
        setRerankerEnabled,
        setRerankerApiKey,
        addMessage,
        clearChat,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocument = () => {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error("useDocument must be used within DocumentProvider");
  }
  return context;
};
