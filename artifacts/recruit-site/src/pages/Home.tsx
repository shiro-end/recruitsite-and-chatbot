import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, GraduationCap, Briefcase, MessagesSquare } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";

export default function Home() {
  const handleDummyClick = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-20">
        {/* Hero Section */}
        <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero background" 
              className="w-full h-full object-cover"
            />
            {/* Gradient Overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-bold tracking-wider mb-6 border border-primary/20">
                RECRUITMENT 2025
              </span>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-foreground leading-[1.1] mb-6">
                あなたの可能性を、<br />
                <span className="text-gradient">ここから。</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl">
                デモ株式会社は、次の時代を創る挑戦者を求めています。
                私たちと一緒に、世界を変えるイノベーションを生み出しませんか。
              </p>
            </motion.div>
          </div>
        </section>

        {/* Recruitment Paths Section */}
        <section className="py-24 bg-secondary/30 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">採用情報</h2>
              <p className="text-muted-foreground">あなたに合ったエントリー方法をお選びください</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* New Grad Card */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-card rounded-3xl p-8 shadow-lg shadow-black/5 border border-border flex flex-col items-center text-center opacity-80"
              >
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">新卒採用</h3>
                <p className="text-muted-foreground mb-8 flex-1">
                  2025年3月卒業予定の学生向けのエントリーはこちらから。
                </p>
                <button 
                  onClick={handleDummyClick}
                  className="w-full py-4 rounded-xl bg-gray-100 text-gray-400 font-semibold cursor-not-allowed"
                >
                  エントリー受付終了
                </button>
              </motion.div>

              {/* Mid Career Card */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-card rounded-3xl p-8 shadow-lg shadow-black/5 border border-border flex flex-col items-center text-center opacity-80"
              >
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                  <Briefcase className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">中途採用</h3>
                <p className="text-muted-foreground mb-8 flex-1">
                  これまでの経験や専門スキルを活かしてキャリアアップを目指す方へ。
                </p>
                <button 
                  onClick={handleDummyClick}
                  className="w-full py-4 rounded-xl bg-gray-100 text-gray-400 font-semibold cursor-not-allowed"
                >
                  現在募集はありません
                </button>
              </motion.div>

              {/* OB/OG Visit Card - Active */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className={cn(
                  "bg-card rounded-3xl p-8 border-2 border-primary/20 flex flex-col items-center text-center",
                  "shadow-xl shadow-primary/10 relative overflow-hidden group hover:border-primary/50 transition-colors"
                )}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
                
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                  <MessagesSquare className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">OB/OG訪問 (AI)</h3>
                <p className="text-muted-foreground mb-8 flex-1">
                  実際の現場で働く社員をモデルにしたAIが、あなたの疑問にリアルにお答えします。
                </p>
                <Link 
                  href="/chat"
                  className={cn(
                    "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2",
                    "bg-primary text-primary-foreground shadow-lg shadow-primary/30",
                    "hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300"
                  )}
                >
                  チャットを始める
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Simple Footer */}
      <footer className="bg-foreground py-12 text-center text-secondary/60">
        <p>© 2025 Demo Corporation. All rights reserved.</p>
      </footer>
    </div>
  );
}
