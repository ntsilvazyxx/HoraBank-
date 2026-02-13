import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import ProgressRing from "@/components/ProgressRing";
import SetGoalDialog from "@/components/SetGoalDialog";
import AddEntryDialog from "@/components/AddEntryDialog";
import EntryHistory from "@/components/EntryHistory";
import CompensationCalendar from "@/components/CompensationCalendar";
import { Button } from "@/components/ui/button";
import { LogOut, Clock, TrendingUp, CalendarDays, ListChecks } from "lucide-react";

interface Goal {
  id: string;
  total_minutes: number;
}

interface Entry {
  id: string;
  minutes: number;
  entry_date: string;
  description: string | null;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeTab, setActiveTab] = useState<"calendar" | "history">("calendar");

  const fetchData = useCallback(async () => {
    if (!user) return;

    const { data: goalData } = await supabase
      .from("hour_goals")
      .select("id, total_minutes")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    setGoal(goalData);

    if (goalData) {
      const { data: entriesData } = await supabase
        .from("time_entries")
        .select("id, minutes, entry_date, description")
        .eq("goal_id", goalData.id)
        .order("entry_date", { ascending: false });

      setEntries(entriesData || []);
    } else {
      setEntries([]);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const completedMinutes = entries.reduce((sum, e) => sum + e.minutes, 0);
  const entryDates = [...new Set(entries.map((e) => e.entry_date))];
  const remaining = Math.max(0, (goal?.total_minutes || 0) - completedMinutes);

  // Stats
  const totalDays = entryDates.length;
  const avgMinutesPerDay = totalDays > 0 ? Math.round(completedMinutes / totalDays) : 0;
  const avgH = Math.floor(avgMinutesPerDay / 60);
  const avgM = avgMinutesPerDay % 60;

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/50 px-4 py-3 bg-background/80 backdrop-blur-lg">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-semibold text-lg text-foreground">HoraBank</span>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="text-muted-foreground">
            <LogOut className="w-4 h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* Actions */}
        <div className="flex items-center justify-between gap-2">
          <SetGoalDialog onGoalSet={fetchData} currentGoalId={goal?.id} />
          {goal && <AddEntryDialog goalId={goal.id} onEntryAdded={fetchData} />}
        </div>

        {!goal ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 glow-primary">
              <Clock className="w-8 h-8 text-primary animate-pulse-glow" />
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-2">Defina sua meta</h2>
            <p className="text-muted-foreground text-sm">Comece definindo quantas horas extras você precisa compensar.</p>
          </div>
        ) : (
          <>
            {/* Progress Ring */}
            <div className="flex justify-center">
              <div className="glass rounded-3xl p-5 sm:p-8 glow-primary w-full max-w-xs flex justify-center">
                <ProgressRing totalMinutes={goal.total_minutes} completedMinutes={completedMinutes} />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="glass rounded-xl p-3 text-center">
                <TrendingUp className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Registros</p>
                <p className="text-lg font-display font-bold text-foreground">{entries.length}</p>
              </div>
              <div className="glass rounded-xl p-3 text-center">
                <CalendarDays className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Dias ativos</p>
                <p className="text-lg font-display font-bold text-foreground">{totalDays}</p>
              </div>
              <div className="glass rounded-xl p-3 text-center">
                <ListChecks className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Média/dia</p>
                <p className="text-lg font-display font-bold text-foreground">
                  {avgH > 0 ? `${avgH}h` : ""}{avgM}m
                </p>
              </div>
            </div>

            {/* Tabs for Calendar / History */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex border-b border-border/50">
                <button
                  onClick={() => setActiveTab("calendar")}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === "calendar"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  Calendário
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === "history"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  Histórico
                </button>
              </div>
              <div className="p-4">
                {activeTab === "calendar" ? (
                  <CompensationCalendar entryDates={entryDates} />
                ) : (
                  <EntryHistory entries={entries} onEntryDeleted={fetchData} />
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
