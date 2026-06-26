import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Check } from "lucide-react";
import { downloadCSV } from "@/lib/csvExport";
import type { Reading } from "@/lib/sensorApi";
import { cn } from "@/lib/utils";

interface Props {
  data: Reading[];
  className?: string;
  label?: string;
}

export const ExportCSVButton = ({ data, className, label = "Export ke CSV" }: Props) => {
  const [done, setDone] = useState(false);

  const handleClick = () => {
    downloadCSV(data);
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "relative inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm",
        "text-background bg-gradient-to-r from-neon-cyan to-neon-purple",
        "shadow-[0_0_15px_rgba(6,255,199,0.35)] hover:shadow-[0_0_28px_rgba(168,85,247,0.55)]",
        "transition-shadow duration-300 overflow-hidden",
        className
      )}
    >
      {done ? (
        <>
          <Check className="w-4 h-4" />
          <span>Tersimpan</span>
        </>
      ) : (
        <>
          <motion.span
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex"
          >
            <Download className="w-4 h-4" />
          </motion.span>
          <span>📥 {label}</span>
        </>
      )}
    </motion.button>
  );
};
