const colorMap = {
  PENDING: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  APPROVED: 'bg-blue-100 text-blue-700 border border-blue-200',
  ACTIVE: 'bg-green-100 text-green-700 border border-green-200',
  RETURNED: 'bg-gray-100 text-gray-700 border border-gray-200',
  CANCELLED: 'bg-red-100 text-red-700 border border-red-200',
  REJECTED: 'bg-red-100 text-red-700 border border-red-200',
  OVERDUE: 'bg-orange-100 text-orange-700 border border-orange-200',
  DISPUTED: 'bg-purple-100 text-purple-700 border border-purple-200',
  COMPLETED: 'bg-green-100 text-green-700 border border-green-200',
  ACCEPTED: 'bg-blue-100 text-blue-700 border border-blue-200',
  READY_FOR_PICKUP: 'bg-teal-100 text-teal-700 border border-teal-200',
  pending: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  approved: 'bg-green-100 text-green-700 border border-green-200',
  rejected: 'bg-red-100 text-red-700 border border-red-200',
  flagged: 'bg-orange-100 text-orange-700 border border-orange-200',
  open: 'bg-blue-100 text-blue-700 border border-blue-200',
  resolved: 'bg-green-100 text-green-700 border border-green-200',
  dismissed: 'bg-gray-100 text-gray-700 border border-gray-200',
  under_review: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  RENT: 'bg-purple-100 text-purple-700 border border-purple-200',
  SALE: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  BOTH: 'bg-blue-100 text-blue-700 border border-blue-200',
};

export default function StatusBadge({ status, size = 'sm' }) {
  const sizes = { xs: 'text-xs px-1.5 py-0.5', sm: 'text-xs px-2.5 py-0.5', md: 'text-sm px-3 py-1' };
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizes[size]} ${colorMap[status] || 'bg-gray-100 text-gray-700'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}
