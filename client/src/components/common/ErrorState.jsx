import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="bg-red-50 rounded-full p-5 mb-4">
        <AlertTriangle className="h-10 w-10 text-red-400" />
      </div>
      <p className="text-gray-700 font-medium">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 btn-secondary">
          <RefreshCw className="h-4 w-4" /> Try Again
        </button>
      )}
    </div>
  );
}
