import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Clock, Target, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fakePlan = [
  { day: "Day 1-3", task: "Research and gather reference materials", done: false },
  { day: "Day 4-7", task: "Create initial outline and structure", done: false },
  { day: "Day 8-14", task: "Build first draft / prototype", done: false },
  { day: "Day 15-21", task: "Iterate, refine, and test", done: false },
  { day: "Day 22-28", task: "Final polish and submission", done: false },
];

const GoalCreation = () => {
  const [goal, setGoal] = useState("");
  const [mode, setMode] = useState<"solo" | "group">("solo");
  const [stake, setStake] = useState("");
  const [showPlan, setShowPlan] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = () => {
    if (!goal || !stake) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setShowPlan(true);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-dark pt-24 pb-16">
      <div className="container mx-auto max-w-2xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-3xl font-bold">
            Create Your <span className="text-gradient-gold">Goal</span>
          </h1>
          <p className="mb-8 text-muted-foreground">
            Define your mission, stake your A0GI, and let AI generate your plan.
          </p>

          <div className="space-y-6 rounded-xl border border-border bg-card p-6">
            <div>
              <Label className="mb-2 text-sm text-muted-foreground">Your Goal</Label>
              <Textarea
                placeholder="e.g., Launch my SaaS product MVP in 30 days"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="min-h-[80px] resize-none border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:ring-primary"
              />
            </div>

            <div>
              <Label className="mb-2 text-sm text-muted-foreground">Mode</Label>
              <div className="flex gap-3">
                {(["solo", "group"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`flex-1 rounded-lg border px-4 py-3 text-sm font-medium transition-all ${
                      mode === m
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-secondary text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {m === "solo" ? (
                      <span className="flex items-center justify-center gap-2"><Target className="h-4 w-4" /> Solo</span>
                    ) : (
                      <span className="flex items-center justify-center gap-2"><Sparkles className="h-4 w-4" /> Group</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2 text-sm text-muted-foreground">Stake Amount (A0GI)</Label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.1"
                  value={stake}
                  onChange={(e) => setStake(e.target.value)}
                  className="border-border bg-secondary pr-12 text-foreground placeholder:text-muted-foreground focus:ring-primary"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                   A0GI
                </span>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!goal || !stake || generating}
              className="w-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {generating ? (
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-spin" /> Generating Plan...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Generate My Plan <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </div>

          {/* AI Plan */}
          <AnimatePresence>
            {showPlan && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-8 rounded-xl border border-primary/20 bg-card p-6"
              >
                <div className="mb-6 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold">AI-Generated Plan</h2>
                </div>

                <div className="mb-4 flex items-center gap-4 rounded-lg bg-secondary p-3">
                  <Clock className="h-4 w-4 text-primary" />
                  <div>
                    <span className="text-xs text-muted-foreground">Deadline</span>
                    <p className="font-mono text-sm font-semibold text-foreground">28 Days from Stake</p>
                  </div>
                  <div className="ml-auto text-right">
                    <span className="text-xs text-muted-foreground">At Risk</span>
                    <p className="font-mono text-sm font-semibold text-primary">{stake} A0GI</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {fakePlan.map((step, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 rounded-lg border border-border bg-secondary/50 p-3"
                    >
                      <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-primary/30 font-mono text-xs text-primary">
                        {i + 1}
                      </div>
                      <div>
                        <span className="font-mono text-xs text-primary">{step.day}</span>
                        <p className="text-sm text-foreground">{step.task}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <Button className="mt-6 w-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90 transition-opacity">
                  Confirm & Stake {stake} A0GI
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default GoalCreation;
