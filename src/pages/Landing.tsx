import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Users, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  { label: "Total Staked", value: "2,847 A0GI", icon: TrendingUp },
  { label: "Goals Completed", value: "12,493", icon: Zap },
  { label: "Active Rounds", value: "384", icon: Users },
  { label: "Success Rate", value: "78%", icon: Shield },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Hero */}
      <section className="relative flex min-h-[90vh] items-center overflow-hidden pt-16">
        {/* Background glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />

        <div className="container relative mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-gold" />
              Now Live on 0G Chain
            </div>

            <h1 className="mb-4 text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
              Trial by{" "}
              <span className="text-gradient-gold">Stake</span>
            </h1>

            <p className="mb-2 font-mono text-lg font-semibold tracking-widest text-primary sm:text-xl">
              PROOF OR PAY
            </p>

            <p className="mx-auto mb-10 max-w-xl text-base text-muted-foreground sm:text-lg">
              Stake crypto against your goals. Complete them with verified proof — or lose your stake.
              Solo accountability or group rounds with real consequences. Powered by A0GI, with ETH support coming soon.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/create">
                <Button size="lg" className="bg-gradient-gold text-primary-foreground font-semibold px-8 shadow-gold hover:opacity-90 transition-opacity">
                  Start Solo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/rounds">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary/30 text-primary hover:bg-primary/10 px-8"
                >
                  Join a Round
                  <Users className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 divide-x divide-border md:grid-cols-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex flex-col items-center gap-1 py-8"
              >
                <stat.icon className="mb-2 h-5 w-5 text-primary" />
                <span className="font-mono text-2xl font-bold text-foreground">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16 text-center text-3xl font-bold"
          >
            How It <span className="text-gradient-gold">Works</span>
          </motion.h2>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
            {[
              { step: "01", title: "Set Your Goal", desc: "Define your goal and stake A0GI against it." },
              { step: "02", title: "Prove Completion", desc: "Submit proof — files, links, or descriptions — for AI verification." },
              { step: "03", title: "Win or Lose", desc: "Hit your deadline and reclaim your stake. Miss it, and it's redistributed." },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-gold"
              >
                <span className="mb-4 inline-block font-mono text-3xl font-bold text-primary/30 group-hover:text-primary transition-colors">
                  {item.step}
                </span>
                <h3 className="mb-2 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          © 2026 Trial by Stake. All rights reserved. Built on 0G Chain.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
