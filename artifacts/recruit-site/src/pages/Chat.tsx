import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, Briefcase, Megaphone, 
  Code2, Lightbulb, ShoppingCart, User, Cpu, Sparkles
} from "lucide-react";
import { JOB_ROLES, type JobRole, type Question } from "@/data/mock-data";
import { askOpenAI } from "@/lib/openai";
import { cn } from "@/lib/utils";

export interface Message {
  id: string;
  role: 'ai' | 'user';
  content: string;
}

const iconMap: Record<string, React.ElementType> = {
  Briefcase, Megaphone, Code2, Lightbulb, ShoppingCart
};

export default function Chat() {
  const [selectedJob, setSelectedJob] = useState<JobRole | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [textInput, setTextInput] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, showOtherInput]);

  const handleJobSelect = (job: JobRole) => {
    setSelectedJob(job);
    setMessages([
      {
        id: Date.now().toString(),
        role: 'ai',
        content: `こんにちは！${job.name}の担当AIです。${job.name}についてどんなことでも聞いてください。よくある質問を選ぶか、「その他」から自由に入力してください。`
      }
    ]);
    setShowOtherInput(false);
  };

  const handleReset = () => {
    setSelectedJob(null);
    setMessages([]);
    setShowOtherInput(false);
    setTextInput('');
  };

  const simulateTyping = async (callback: () => void, delay = 1000) => {
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, delay));
    setIsTyping(false);
    callback();
  };

  const handleMockQuestion = (q: Question) => {
    // Add user message
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: q.q };
    setMessages(prev => [...prev, userMsg]);
    
    // Simulate AI response
    simulateTyping(() => {
      setMessages(prev => [
        ...prev, 
        { id: Date.now().toString(), role: 'ai', content: q.a }
      ]);
    }, 1500);
  };

  const handleCustomSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textInput.trim() || !selectedJob) return;

    const userText = textInput.trim();
    setTextInput('');
    setShowOtherInput(false);

    // Add user message
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: userText };
    setMessages(prev => [...prev, userMsg]);
    
    setIsTyping(true);
    
    // Call OpenAI
    const aiResponseText = await askOpenAI(selectedJob.name, userText, messages);
    
    setIsTyping(false);
    setMessages(prev => [
      ...prev,
      { id: Date.now().toString(), role: 'ai', content: aiResponseText }
    ]);
  };

  const renderRoleSelection = () => (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/5"
        >
          <Cpu className="w-10 h-10" />
        </motion.div>
        <h1 className="text-3xl font-bold text-foreground mb-4">話を聞きたい職種を選んでください</h1>
        <p className="text-muted-foreground">現場で活躍する社員を学習したAIが対応します</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {JOB_ROLES.map((job, idx) => {
          const Icon = iconMap[job.icon] || Briefcase;
          return (
            <motion.button
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => handleJobSelect(job)}
              className={cn(
                "text-left p-6 rounded-2xl bg-card border-2 border-border shadow-sm hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10",
                "transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
              )}
            >
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{job.name}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
            </motion.button>
          );
        })}
      </div>
      
      <div className="mt-16 text-center">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          採用サイトトップへ戻る
        </Link>
      </div>
    </div>
  );

  const renderChatInterface = () => {
    // Determine questions not yet asked
    const askedQuestions = messages.filter(m => m.role === 'user').map(m => m.content);
    const availableQuestions = selectedJob?.questions.filter(q => !askedQuestions.includes(q.q)) || [];
    
    // Only show options if AI is not currently typing
    const showOptions = !isTyping && !showOtherInput && (availableQuestions.length > 0 || true);

    return (
      <div className="max-w-3xl mx-auto h-[100dvh] flex flex-col bg-background/50 backdrop-blur-3xl shadow-2xl md:border-x border-border">
        {/* Chat Header */}
        <header className="flex-none h-16 glass-panel border-b border-border flex items-center px-4 justify-between z-10">
          <button 
            onClick={handleReset}
            className="p-2 -ml-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title="職種選択に戻る"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
               <img 
                 src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} 
                 alt="AI Avatar" 
                 className="w-full h-full object-cover"
               />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-none">{selectedJob?.name}担当 AI</span>
              <span className="text-[10px] text-green-500 font-medium mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                オンライン
              </span>
            </div>
          </div>
          
          <div className="w-9" /> {/* Spacer for centering */}
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                {/* Avatar */}
                <div className="flex-none">
                  {msg.role === 'ai' ? (
                    <div className="w-10 h-10 rounded-full bg-primary overflow-hidden shadow-md">
                      <img 
                        src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} 
                        alt="AI" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground shadow-md">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>

                {/* Bubble */}
                <div className={cn(
                  "px-5 py-3.5 rounded-2xl shadow-sm text-[15px] leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-primary text-primary-foreground rounded-tr-sm" 
                    : "bg-white border border-border/50 text-foreground rounded-tl-sm"
                )}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4 max-w-[85%] mr-auto"
            >
              <div className="flex-none w-10 h-10 rounded-full bg-primary overflow-hidden shadow-md">
                <img src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} alt="AI" className="w-full h-full object-cover" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-white border border-border/50 rounded-tl-sm shadow-sm flex items-center gap-1.5 h-[52px]">
                <div className="w-2 h-2 rounded-full bg-primary/40 typing-dot" />
                <div className="w-2 h-2 rounded-full bg-primary/40 typing-dot" />
                <div className="w-2 h-2 rounded-full bg-primary/40 typing-dot" />
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area / Options */}
        <div className="flex-none p-4 bg-background border-t border-border/50 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] z-10">
          <AnimatePresence mode="wait">
            {showOptions && (
              <motion.div
                key="options"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2"
              >
                {availableQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleMockQuestion(q)}
                    className="text-left p-3.5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary-foreground text-sm font-medium transition-colors hover:border-primary/40 truncate text-primary"
                  >
                    {q.q}
                  </button>
                ))}
                
                <button
                  onClick={() => setShowOtherInput(true)}
                  className="text-left p-3.5 rounded-xl border border-dashed border-muted-foreground/40 bg-secondary/50 hover:bg-secondary text-foreground text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  その他（自由入力でAIに聞く）
                </button>
              </motion.div>
            )}

            {showOtherInput && !isTyping && (
              <motion.form
                key="input-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onSubmit={handleCustomSubmit}
                className="flex items-end gap-2"
              >
                <button
                  type="button"
                  onClick={() => setShowOtherInput(false)}
                  className="p-3 mb-1 text-muted-foreground hover:bg-secondary rounded-full transition-colors flex-none"
                  title="選択肢に戻る"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex-1 relative">
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={`${selectedJob?.name}について自由に質問してください...`}
                    className="w-full resize-none rounded-2xl border-2 border-border bg-white px-4 py-3.5 pr-12 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-sm min-h-[56px] max-h-[120px]"
                    rows={1}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleCustomSubmit();
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="absolute right-2 bottom-2 p-2 rounded-xl bg-primary text-white disabled:opacity-40 disabled:hover:bg-primary hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-secondary/20">
      <AnimatePresence mode="wait">
        {!selectedJob ? (
          <motion.div key="step-1" exit={{ opacity: 0, scale: 0.95 }} className="min-h-screen flex items-center">
            {renderRoleSelection()}
          </motion.div>
        ) : (
          <motion.div key="step-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-screen">
            {renderChatInterface()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
