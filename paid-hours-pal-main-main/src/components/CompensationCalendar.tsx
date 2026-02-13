import { Calendar } from "@/components/ui/calendar";
import { ptBR } from "date-fns/locale";

interface CompensationCalendarProps {
  entryDates: string[]; // "yyyy-MM-dd"
}

const CompensationCalendar = ({ entryDates }: CompensationCalendarProps) => {
  const highlightedDays = entryDates.map((d) => new Date(d + "T12:00:00"));

  return (
    <div className="flex justify-center">
      <Calendar
        mode="multiple"
        selected={highlightedDays}
        locale={ptBR}
        className="p-0 sm:p-3 pointer-events-auto w-full"
        classNames={{
          day_selected: "bg-primary/20 text-primary font-semibold hover:bg-primary/30",
          day_today: "border border-primary/50",
          months: "w-full",
          month: "w-full",
          table: "w-full",
          head_row: "w-full",
          row: "w-full",
        }}
      />
    </div>
  );
};

export default CompensationCalendar;
