import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Plus } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface AddEntryDialogProps {
  goalId: string;
  onEntryAdded: () => void;
}

const AddEntryDialog = ({ goalId, onEntryAdded }: AddEntryDialogProps) => {
  const { user } = useAuth();
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [description, setDescription] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const totalMinutes = (parseInt(hours || "0") * 60) + parseInt(minutes || "0");

    const { error } = await supabase.from("time_entries").insert({
      user_id: user.id,
      goal_id: goalId,
      minutes: totalMinutes,
      entry_date: format(date, "yyyy-MM-dd"),
      description: description.trim() || null,
    });

    if (error) {
      toast.error("Erro ao registrar");
    } else {
      toast.success("Horas registradas!");
      setOpen(false);
      setHours("");
      setMinutes("");
      setDescription("");
      setDate(new Date());
      onEntryAdded();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Registrar Horas
        </Button>
      </DialogTrigger>
      <DialogContent className="glass">
        <DialogHeader>
          <DialogTitle className="font-display">Registrar Horas Compensadas</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Data</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {format(date, "dd 'de' MMMM, yyyy", { locale: ptBR })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  disabled={(d) => d > new Date()}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label>Horas</Label>
              <Input type="number" min="0" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="1" />
            </div>
            <div className="flex-1 space-y-2">
              <Label>Minutos</Label>
              <Input type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="30" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Descrição (opcional)</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Almoço reduzido" maxLength={200} />
          </div>
          <Button type="submit" className="w-full">Registrar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEntryDialog;
