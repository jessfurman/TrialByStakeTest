import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, Link as LinkIcon, FileText, Sparkles, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Status = "idle" | "pending" | "verified" | "rejected";

const ProofSubmission = () => {
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleSubmit = () => {
    setStatus("pending");
    setTimeout(() => {
      setStatus(Math.random() > 0.3 ? "verified" : "rejected");
    }, 3000);
  };

  const statusConfig = {
    idle: { icon: Sparkles, label: "Ready to Submit", color: "text-muted-foreground", bg: "bg-secondary" },
    pending: { icon: Clock, label: "Verifying...", color: "text-warning", bg: "bg-warning/10" },
    verified: { icon: CheckCircle2, label: "Verified ✓", color: "text-success", bg: "bg-success/10" },
    rejected: { icon: XCircle, label: "Rejected", color: "text-danger", bg: "bg-danger/10" },
  };

  const currentStatus = statusConfig[status];

  return (
    <div className="min-h-screen bg-gradient-dark pt-24 pb-16">
      <div className="container mx-auto max-w-2xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-3xl font-bold">
            Submit <span className="text-gradient-gold">Proof</span>
          </h1>
          <p className="mb-8 text-muted-foreground">
            Provide evidence of task completion for AI verification.
          </p>

          {/* Status Indicator */}
          <motion.div
            key={status}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mb-6 flex items-center gap-3 rounded-xl border border-border p-4 ${currentStatus.bg}`}
          >
            <currentStatus.icon className={`h-5 w-5 ${currentStatus.color} ${status === "pending" ? "animate-spin" : ""}`} />
            <span className={`font-medium ${currentStatus.color}`}>{currentStatus.label}</span>
          </motion.div>

          <div className="space-y-6 rounded-xl border border-border bg-card p-6">
            {/* File Upload */}
            <div>
              <Label className="mb-2 text-sm text-muted-foreground">Upload File</Label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/50 p-8 transition-colors hover:border-primary/30">
                <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
                {fileName ? (
                  <span className="text-sm font-medium text-foreground">{fileName}</span>
                ) : (
                  <>
                    <span className="text-sm font-medium text-foreground">Drop your file here</span>
                    <span className="text-xs text-muted-foreground">or click to browse</span>
                  </>
                )}
                <input type="file" className="hidden" onChange={handleFileChange} />
              </label>
            </div>

            {/* URL */}
            <div>
              <Label className="mb-2 text-sm text-muted-foreground">
                <LinkIcon className="mr-1 inline h-3.5 w-3.5" /> URL Link
              </Label>
              <Input
                placeholder="https://github.com/your-repo/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:ring-primary"
              />
            </div>

            {/* Description */}
            <div>
              <Label className="mb-2 text-sm text-muted-foreground">
                <FileText className="mr-1 inline h-3.5 w-3.5" /> Description
              </Label>
              <Textarea
                placeholder="Describe what you completed and how it meets the goal..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[100px] resize-none border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:ring-primary"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={status === "pending" || (!url && !fileName && !description)}
              className="w-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Submit for AI Verification
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProofSubmission;
