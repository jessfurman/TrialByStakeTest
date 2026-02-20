import { motion } from "framer-motion";
import { Clock, Flame, CheckCircle2, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const goals = [
  {
    id: 1,
    title: "Launch SaaS MVP",
    stake: "0.5",
    progress: 65,
    daysLeft: 12,
    tasks: 5,
    completed: 3,
    status: "on-track" as const,
  },
  {
    id: 2,
    title: "Complete Solidity Course",
    stake: "0.2",
    progress: 30,
    daysLeft: 4,
    tasks: 8,
    completed: 2,
    status: "at-risk" as const,
  },
  {
    id: 3,
    title: "Ship Mobile App v2",
    stake: "1.0",
    progress: 90,
    daysLeft: 18,
    tasks: 6,
    completed: 5,
    status: "on-track" as const,
  },
];

const Dashboard = () => {
  const totalStaked = goals.reduce((a, g) => a + parseFloat(g.stake), 0);

  return (
    <div className="min-h-screen bg-gradient-dark pt-24 pb-16">
      <div className="container mx-auto max-w-4xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-3xl font-bold">
            Your <span className="text-gradient-gold">Dashboard</span>
          </h1>
          <p className="mb-8 text-muted-foreground">Track your goals and protect your stake.</p>

          {/* Summary */}
          <div className="mb-8 grid grid-cols-3 gap-4">
            {[
              { label: "Active Goals", value: goals.length, icon: Flame },
              { label: "Total Staked", value: `${totalStaked} A0GI`, icon: AlertTriangle },
              { label: "Completed", value: "7", icon: CheckCircle2 },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-border bg-card p-4 text-center"
              >
                <s.icon className="mx-auto mb-2 h-5 w-5 text-primary" />
                <p className="font-mono text-xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Goal Cards */}
          <div className="space-y-4">
            {goals.map((goal, i) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className={`rounded-xl border bg-card p-5 transition-all hover:shadow-gold ${
                  goal.status === "at-risk" ? "border-danger/30" : "border-border"
                }`}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{goal.title}</h3>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="font-mono text-sm text-primary">{goal.stake} A0GI</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        goal.status === "at-risk"
                          ? "bg-danger/10 text-danger"
                          : "bg-success/10 text-success"
                      }`}>
                        {goal.status === "at-risk" ? (
                          <><AlertTriangle className="h-3 w-3" /> At Risk</>
                        ) : (
                          <><CheckCircle2 className="h-3 w-3" /> On Track</>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-mono text-sm font-medium text-foreground">
                      {goal.daysLeft}d left
                    </span>
                  </div>
                </div>

                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{goal.completed}/{goal.tasks} tasks</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2 bg-secondary [&>div]:bg-gradient-gold" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
