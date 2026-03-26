import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, Briefcase, Megaphone, 
  Code2, Lightbulb, ShoppingCart, User, Cpu, Sparkles
} from "lucide-react";
import { JOB_ROLES, type JobRole, type Question, type Employee } from "@/data/mock-data";
import { askOpenAI } from "@/lib/openai";
import { cn } from "@/lib/utils";

export interface Message {
  id: string;
  role: 'ai' | 'user';
  content: string;
}

interface SelectedContext {
  job: JobRole;
  employee: Employee | null;
}

const iconMap: Record<string, React.ElementType> = {
  Briefcase, Megaphone, Code2, Lightbulb, ShoppingCart
};

function getSurname(fullName: string): string {
  return fullName.split(' ')[0] + 'さん';
}

function getTagStyle(tag: string): string {
  if (tag === 'メンバー' || tag === '管理職') {
    return 'bg-indigo-50 text-indigo-600';
  }
  if (tag === '異業種から転職' || tag === '社内公募で異動') {
    return 'bg-amber-50 text-amber-700';
  }
  return 'bg-teal-50 text-teal-700';
}

function JobCard({
  job,
  idx,
  onSelectJob,
  onSelectEmployee,
}: {
  job: JobRole;
  idx: number;
  onSelectJob: (job: JobRole) => void;
  onSelectEmployee: (job: JobRole, employee: Employee) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const Icon = iconMap[job.icon] || Briefcase;

  return (
    <motion.div
      key={job.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.1 }}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        onClick={() => onSelectJob(job)}
        className={cn(
          "w-full text-left rounded-2xl bg-card border-2 border-border shadow-sm",
          "transition-all duration-300 group relative overflow-hidden",
          hovered
            ? "p-7 border-primary/50 shadow-2xl shadow-primary/15 -translate-y-2 scale-[1.03]"
            : "p-6"
        )}
      >
        <div className={cn(
          "w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4 transition-colors duration-300",
          hovered ? "bg-primary text-white" : ""
        )}>
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{job.name}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
      </button>

      {/* Hover popup */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-3 z-50 bg-white rounded-2xl border border-border shadow-2xl shadow-black/10 p-4 w-[300px]"
          >
            <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
              担当OB/OGを選ぶ
            </p>
            <div className="flex flex-col gap-1.5">
              {job.employees.map((emp) => (
                <button
                  key={emp.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEmployee(job, emp);
                  }}
                  className="flex items-center gap-3 text-left px-3 py-2.5 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all group/emp"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-none text-primary text-sm font-bold">
                    {emp.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-semibold text-foreground group-hover/emp:text-primary transition-colors leading-tight">
                        {getSurname(emp.name)}
                      </p>
                      <span className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap",
                        emp.joinType === '新卒'
                          ? "bg-blue-50 text-blue-600"
                          : "bg-emerald-50 text-emerald-600"
                      )}>
                        {emp.joinType}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                      {emp.years}年目 · {emp.branch}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {emp.tags.map((tag) => (
                        <span
                          key={tag}
                          className={cn(
                            "text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap",
                            getTagStyle(tag)
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border/50">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectJob(job);
                }}
                className="w-full text-center text-xs text-muted-foreground hover:text-primary transition-colors py-1"
              >
                担当者を指定せずに質問する →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Chat() {
  const [context, setContext] = useState<SelectedContext | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [textInput, setTextInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, showOtherInput]);

  const buildGreeting = (job: JobRole, employee: Employee | null): string => {
    if (employee) {
      const displayName = getSurname(employee.name);
      return `こんにちは！${displayName}です。${job.name}として${employee.branch}に勤務して${employee.years}年になります（${employee.joinType}入社）。${job.name}についてどんなことでも聞いてください。よくある質問を選ぶか、「その他」から自由に入力してください。`;
    }
    return `こんにちは！${job.name}担当AIです。${job.name}についてどんなことでも聞いてください。よくある質問を選ぶか、「その他」から自由に入力してください。`;
  };

  const handleSelectJob = (job: JobRole) => {
    const ctx: SelectedContext = { job, employee: null };
    setContext(ctx);
    setMessages([{ id: Date.now().toString(), role: 'ai', content: buildGreeting(job, null) }]);
    setShowOtherInput(false);
  };

  const handleSelectEmployee = (job: JobRole, employee: Employee) => {
    const ctx: SelectedContext = { job, employee };
    setContext(ctx);
    setMessages([{ id: Date.now().toString(), role: 'ai', content: buildGreeting(job, employee) }]);
    setShowOtherInput(false);
  };

  const handleReset = () => {
    setContext(null);
    setMessages([]);
    setShowOtherInput(false);
    setTextInput('');
  };

  const simulateTyping = async (callback: () => void, delay = 1500) => {
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, delay));
    setIsTyping(false);
    callback();
  };

  const handleMockQuestion = (q: Question) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: q.q };
    setMessages(prev => [...prev, userMsg]);
    simulateTyping(() => {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: q.a }]);
    });
  };

  const handleCustomSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textInput.trim() || !context) return;

    const userText = textInput.trim();
    setTextInput('');
    setShowOtherInput(false);

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: userText };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    const roleName = context.employee
      ? `${context.employee.name}（${context.job.name}）`
      : context.job.name;
    const aiResponseText = await askOpenAI(roleName, userText, messages);
    setIsTyping(false);
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: aiResponseText }]);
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
        <p className="text-muted-foreground">カードにカーソルを乗せると担当OB/OGを選べます</p>
        <p className="text-xs text-muted-foreground/60 mt-1">※ 氏名は全て仮名です</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {JOB_ROLES.map((job, idx) => (
          <JobCard
            key={job.id}
            job={job}
            idx={idx}
            onSelectJob={handleSelectJob}
            onSelectEmployee={handleSelectEmployee}
          />
        ))}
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
    const job = context!.job;
    const employee = context!.employee;
    const askedQuestions = messages.filter(m => m.role === 'user').map(m => m.content);
    const availableQuestions = job.questions.filter(q => !askedQuestions.includes(q.q));
    const showOptions = !isTyping && !showOtherInput;
    const headerName = employee ? `${getSurname(employee.name)}（${job.name}）` : `${job.name}担当 AI`;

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
              {employee ? (
                <span className="text-sm font-bold text-primary">{employee.name.charAt(0)}</span>
              ) : (
                <img
                  src={`${import.meta.env.BASE_URL}images/avatar-ai.png`}
                  alt="AI Avatar"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-none">{headerName}</span>
              {employee && (
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  {employee.years}年目 · {employee.branch}
                </span>
              )}
              {!employee && (
                <span className="text-[10px] text-green-500 font-medium mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  オンライン
                </span>
              )}
            </div>
          </div>

          <div className="w-9" />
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
                <div className="flex-none">
                  {msg.role === 'ai' ? (
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shadow-md overflow-hidden">
                      {employee ? (
                        <span className="text-base font-bold text-primary">{employee.name.charAt(0)}</span>
                      ) : (
                        <img
                          src={`${import.meta.env.BASE_URL}images/avatar-ai.png`}
                          alt="AI"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground shadow-md">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>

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
              <div className="flex-none w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shadow-md overflow-hidden">
                {employee ? (
                  <span className="text-base font-bold text-primary">{employee.name.charAt(0)}</span>
                ) : (
                  <img src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} alt="AI" className="w-full h-full object-cover" />
                )}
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
                    className="text-left p-3.5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-gray-700 text-sm font-medium transition-colors hover:border-primary/40 truncate"
                  >
                    {q.q}
                  </button>
                ))}

                <button
                  onClick={() => setShowOtherInput(true)}
                  className="text-left p-3.5 rounded-xl border border-dashed border-muted-foreground/40 bg-secondary/50 hover:bg-secondary text-gray-700 text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-primary/60 flex-none" />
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
                    placeholder={`${job.name}について自由に質問してください...`}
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
        {!context ? (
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
