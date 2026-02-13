import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Entry {
  id: string;
  minutes: number;
  entry_date: string;
  description: string | null;
}

interface EntryHistoryProps {
  entries: Entry[];
  onEntryDeleted: () => void;
}

const EntryHistory = ({ entries, onEntryDeleted }: EntryHistoryProps) => {
  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("time_entries").delete().eq("id", id);
    if (error) toast.error("Erro ao excluir");
    else {
      toast.success("Registro excluído");
      onEntryDeleted();
    }
  };

  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>Nenhum registro ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
      {entries.map((entry) => {
        const h = Math.floor(entry.minutes / 60);
        const m = entry.minutes % 60;
        return (
          <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 group">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {h > 0 && `${h}h `}{m > 0 && `${m}min`}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(parseISO(entry.entry_date), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
              {entry.description && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">{entry.description}</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-destructive shrink-0"
              onClick={() => handleDelete(entry.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        );
      })}
    </div>
  );
};

export default EntryHistory;
