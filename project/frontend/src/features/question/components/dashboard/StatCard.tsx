type StatCardProps = {
  title: string;
  value: string | number;
  description: string;
};

export const StatCard = ({ title, value, description }: StatCardProps) => (
  <div className="space-y-2 rounded-lg bg-white p-3 shadow-sm">
    <p className="text-sm font-bold text-gray-600">{title}</p>
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-xs text-gray-400">{description}</p>
  </div>
);
