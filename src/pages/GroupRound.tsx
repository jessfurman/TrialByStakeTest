import { motion } from "framer-motion";
import { Users, Trophy, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const participants = [
  { name: "0xAl1c3", avatar: "A", goal: "Ship NFT marketplace", progress: 85, status: "on-track" as const },
  { name: "0xB0bby", avatar: "B", goal: "Complete DeFi audit", progress: 60, status: "on-track" as const },
  { name: "0xCh4r1", avatar: "C", goal: "Launch DAO governance", progress: 25, status: "at-risk" as const },
  { name: "0xD4n1e", avatar: "D", goal: "Build cross-chain bridge", progress: 72, status: "on-track" as const },
  { name: "0xEv4n5", avatar: "E", goal: "Deploy staking protocol", progress: 15, status: "at-risk" as const },
];

const GroupRound = () => {
  const totalPool = 4.2;

  return (
    <div className="min-h-screen bg-gradient-dark pt-24 pb-16">
      <div className="container mx-auto max-w-3xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-3xl font-bold">
            Group <span className="text-gradient-gold">Round #42</span>
          </h1>
          <p className="mb-8 text-muted-foreground">
            Compete with others. The winners split the losers' stakes.
          </p>

          {/* Pool Info */}
          <div className="mb-8 grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <Users className="mx-auto mb-2 h-5 w-5 text-primary" />
              <p className="font-mono text-xl font-bold text-foreground">{participants.length}</p>
              <p className="text-xs text-muted-foreground">Participants</p>
            </div>
            <div className="rounded-xl border border-primary/20 bg-card p-4 text-center shadow-gold">
              <Trophy className="mx-auto mb-2 h-5 w-5 text-primary" />
              <p className="font-mono text-xl font-bold text-gradient-gold">{totalPool} A0GI</p>
              <p className="text-xs text-muted-foreground">Total Pool</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <AlertTriangle className="mx-auto mb-2 h-5 w-5 text-danger" />
              <p className="font-mono text-xl font-bold text-foreground">2</p>
              <p className="text-xs text-muted-foreground">At Risk</p>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Leaderboard</h2>
            </div>
            <div className="divide-y divide-border">
              {participants
                .sort((a, b) => b.progress - a.progress)
                .map((p, i) => (
                  <motion.div
                    key={p.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 px-5 py-4"
                  >
                    <span className="font-mono text-sm text-muted-foreground w-6">#{i + 1}</span>
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-gold font-bold text-primary-foreground text-sm">
                      {p.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-foreground">{p.name}</span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                          p.status === "at-risk"
                            ? "bg-danger/10 text-danger"
                            : "bg-success/10 text-success"
                        }`}>
                          {p.status === "at-risk" ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                          {p.status === "at-risk" ? "At Risk" : "On Track"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{p.goal}</p>
                      <Progress value={p.progress} className="mt-2 h-1.5 bg-secondary [&>div]:bg-gradient-gold" />
                    </div>
                    <span className="font-mono text-sm text-muted-foreground">{p.progress}%</span>
                  </motion.div>
                ))}
            </div>
          </div>

          <Button className="mt-6 w-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90 transition-opacity">
            Join This Round
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default GroupRound;
