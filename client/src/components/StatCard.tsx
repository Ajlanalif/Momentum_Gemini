import { LucideIcon } from 'lucide-react';
import { Card } from './ui/card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient: string;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export function StatCard({ title, value, icon: Icon, gradient, subtext, trend }: StatCardProps) {
  return (
    <Card className="p-3 hover:shadow-lg transition-shadow duration-200 border-border bg-card">
      <div className="flex flex-col">
        <div className={`w-9 h-9 rounded-lg ${gradient} flex items-center justify-center mb-2`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-muted-foreground text-sm">{title}</p>
          <p className="text-foreground text-xl font-semibold">{value}</p>
        </div>
        {subtext && (
          <p className="text-muted-foreground text-xs mt-1">{subtext}</p>
        )}
      </div>
    </Card>
  );
}
