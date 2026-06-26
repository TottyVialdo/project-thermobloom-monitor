import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  message: string;
  onRetry: () => void;
}

export const ErrorState = ({ message, onRetry }: Props) => (
  <div className="glass rounded-2xl p-8 text-center max-w-md mx-auto animate-fade-in">
    <div className="mx-auto w-14 h-14 rounded-full bg-destructive/15 flex items-center justify-center mb-4">
      <AlertTriangle className="w-7 h-7 text-destructive" />
    </div>
    <h3 className="text-lg font-semibold mb-2">Sensor Tidak Terjangkau</h3>
    <p className="text-sm text-muted-foreground mb-5">{message}</p>
    <Button onClick={onRetry} variant="secondary" className="gap-2">
      <RefreshCw className="w-4 h-4" /> Coba Lagi
    </Button>
  </div>
);
