import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, MessageSquare, Clock, User } from 'lucide-react';
import { getAdminReports, updateReport } from '../../api/admin';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function ReportsDisputes() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState(null);

  const [modal, setModal] = useState({ open: false, id: null, status: null, title: '' });
  const [adminNote, setAdminNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReports = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;

    getAdminReports(params)
      .then(({ data }) => {
        setReports(data.reports || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load incident reports'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReports(1);
  }, [statusFilter]);

  const handleUpdate = async () => {
    if (!modal.id || !modal.status) return;
    setSubmitting(true);
    try {
      await updateReport(modal.id, { status: modal.status, adminNote });
      toast.success(`Report status updated to ${modal.status}`);
      setModal({ open: false, id: null, status: null, title: '' });
      setAdminNote('');
      fetchReports(pagination?.page || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const statuses = ['', 'open', 'under_review', 'resolved', 'dismissed'];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Student Reports & Incident Disputes</h1>
        <p className="text-gray-500 text-sm mt-1">Review allegations of misrepresented items, late returns, damage or conduct issues</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-100">
        {statuses.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap capitalize transition-colors ${
              statusFilter === st
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {st === '' ? 'All Reports' : st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : reports.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          No reports recorded in this filter category.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <div key={rep._id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-50">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-900 text-sm">{rep.reason}</span>
                  <StatusBadge status={rep.status} size="xs" />
                  <span className="text-xs text-gray-400">Filed {formatDate(rep.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  {rep.status !== 'resolved' && (
                    <button
                      onClick={() => setModal({
                        open: true,
                        id: rep._id,
                        status: 'resolved',
                        title: 'Mark as Resolved'
                      })}
                      className="btn-primary text-xs py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700"
                    >
                      Resolve
                    </button>
                  )}
                  {rep.status !== 'dismissed' && (
                    <button
                      onClick={() => setModal({
                        open: true,
                        id: rep._id,
                        status: 'dismissed',
                        title: 'Dismiss Report'
                      })}
                      className="btn-ghost text-xs py-1 px-2.5 text-gray-500"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 text-xs text-gray-600 space-y-2">
                <p className="text-gray-800 leading-relaxed font-normal bg-gray-50 p-3 rounded-lg">
                  "{rep.description}"
                </p>

                <div className="flex items-center gap-4 text-gray-500 flex-wrap">
                  <span>Reporter: <strong className="text-gray-700">{rep.reporter?.name}</strong> ({rep.reporter?.email})</span>
                  {rep.reportedProduct && (
                    <span>Target Equipment: <strong className="text-gray-700">{rep.reportedProduct?.title}</strong></span>
                  )}
                  {rep.reportedUser && (
                    <span>Target User: <strong className="text-gray-700">{rep.reportedUser?.name}</strong></span>
                  )}
                </div>

                {rep.adminNote && (
                  <div className="mt-2 text-xs text-primary-700 bg-primary-50 p-2.5 rounded-lg border border-primary-100">
                    <strong>Admin Note:</strong> {rep.adminNote}
                  </div>
                )}
              </div>
            </div>
          ))}

          <Pagination meta={pagination} onPageChange={(p) => fetchReports(p)} />
        </div>
      )}

      {/* Report resolution modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="font-bold text-gray-900 text-lg mb-2">{modal.title}</h3>
            <p className="text-sm text-gray-600 mb-4">
              Enter an administrative audit note for the record regarding this incident:
            </p>
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g. Spoke with both students, item returned safely with partial deposit compensation."
              className="input-field mb-4 text-sm"
              rows={3}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setModal({ open: false, id: null, status: null, title: '' })}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? 'Updating...' : 'Save Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
