import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface SetGoalDialogProps {
  onGoalSet: () => void;
  currentGoalId?: string;
}

const SetGoalDialog = ({ onGoalSet, currentGoalId }: SetGoalDialogProps) => {
  const { user } = useAuth();
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const totalMinutes = (parseInt(hours || "0") * 60) + parseInt(minutes || "0");
    if (totalMinutes <= 0) {
      toast.error("Defina pelo menos 1 minuto");
      return;
    }

    // Deactivate previous goal
    if (currentGoalId) {
      await supabase.from("hour_goals").update({ is_active: false }).eq("id", currentGoalId);
    }

    const { error } = await supabase.from("hour_goals").insert({
      user_id: user.id,
      total_minutes: totalMinutes,
    });

    if (error) {
      toast.error("Erro ao definir meta");
    } else {
      toast.success("Meta definida!");
      setOpen(false);
      setHours("");
      setMinutes("");
      onGoalSet();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Target className="w-4 h-4 mr-2" />
          {currentGoalId ? "Alterar Meta" : "Definir Meta"}
        </Button>
      </DialogTrigger>
      <DialogContent className="glass">
        <DialogHeader>
          <DialogTitle className="font-display">Definir Meta de Horas</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label>Horas</Label>
              <Input
                type="number"
                min="0"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="18"
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>Minutos</Label>
              <Input
                type="number"
                min="0"
                max="59"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <Button type="submit" className="w-full">Confirmar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SetGoalDialog;
