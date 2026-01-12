import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { getBidsByGigId, hireFreelancer } from '../store/bid.slice';
import { toast } from 'react-toastify';

const ProposalsSidebar = ({ gigId, gigStatus }) => {
    const dispatch = useDispatch();
    const { bids, isLoading } = useSelector((state) => state.bid);

    useEffect(() => {
        dispatch(getBidsByGigId(gigId));
    }, [dispatch, gigId]);

    const onHire = (bidId) => {
        if (window.confirm('Are you sure you want to hire this freelancer? This action cannot be undone.')) {
            dispatch(hireFreelancer(bidId))
                .unwrap()
                .then(() => toast.success('Freelancer hired!'))
                .catch((err) => toast.error(err));
        }
    };

    if (isLoading) return <div className="text-gray-500 text-sm">Loading proposals...</div>;

    if (bids.length === 0) {
        return (
            <div className="card p-6 text-center">
                <h3 className="font-medium text-gray-900 mb-2">Proposals</h3>
                <p className="text-sm text-gray-500">No proposals yet.</p>
            </div>
        );
    }

    return (
        <div className="card p-0 overflow-hidden flex flex-col max-h-[600px]">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900">Proposals ({bids.length})</h3>
            </div>

            <div className="overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {bids.map((bid) => (
                    <div key={bid._id} className="border border-gray-200 rounded-lg p-3 hover:border-upwork-green transition-colors bg-white">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-600 shrink-0">
                                {bid.freelancerId.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-bold text-sm text-gray-900 truncate hover:text-upwork-green transition-colors">
                                    <Link to={`/profile/${bid.freelancerId._id}`}>{bid.freelancerId.name}</Link>
                                </h4>
                                <p className="text-xs text-gray-500 truncate">{bid.freelancerId.title || 'Freelancer'}</p>
                            </div>
                        </div>

                        <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-upwork-green text-sm">${bid.price}</span>
                            {bid.status === 'hired' && (
                                <span className="bg-[#14a800] text-white px-2 py-0.5 rounded text-xs font-bold">Hired</span>
                            )}
                            {bid.status === 'rejected' && (
                                <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-xs font-bold">Rejected</span>
                            )}
                            {bid.status === 'pending' && (
                                <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-xs font-bold">Pending</span>
                            )}
                        </div>

                        <p className="text-xs text-gray-600 line-clamp-3 mb-3 leading-relaxed">
                            {bid.message}
                        </p>

                        {gigStatus === 'open' && bid.status === 'pending' && (
                            <button
                                onClick={() => onHire(bid._id)}
                                className="w-full bg-upwork-green hover:bg-upwork-green-hover text-white text-xs font-bold py-2 rounded transition-colors"
                            >
                                Hire
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProposalsSidebar;
