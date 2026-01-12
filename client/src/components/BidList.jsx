import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { getBidsByGigId, hireFreelancer } from '../store/bid.slice';
import { toast } from 'react-toastify';

const BidList = ({ gigId, gigStatus }) => {
    const dispatch = useDispatch();
    const { bids, isLoading, message } = useSelector((state) => state.bid);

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

    if (isLoading) return <div className="mt-8 text-gray-500">Loading proposals...</div>;

    return (
        <div className="mt-10">
            <h3 className="text-2xl font-medium mb-6">Review Proposals ({bids.length})</h3>

            {bids.length === 0 && (
                <div className="bg-white p-10 rounded-2xl border border-gray-200 text-center">
                    <div className="inline-block p-4 rounded-full bg-gray-100 mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900">No proposals yet</h4>
                    <p className="text-gray-500 mt-2">Freelancers will start bidding soon. Check back later.</p>
                </div>
            )}

            <div className="space-y-4">
                {bids.map((bid) => (
                    <div key={bid._id} className="card p-6 border-l-4 border-l-transparent hover:border-l-upwork-green transition-all">
                        <div className="flex justify-between items-start">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 text-lg">
                                    {bid.freelancerId.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg text-upwork-green hover:underline cursor-pointer">
                                        <Link to={`/profile/${bid.freelancerId._id}`}>{bid.freelancerId.name}</Link>
                                    </h4>
                                    <p className="text-gray-500 text-sm mb-1">{bid.freelancerId.email}</p>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span className="font-bold text-gray-700">98% Job Success</span>
                                        <div className="h-1 w-1 bg-gray-300 rounded-full"></div>
                                        <span className="text-gray-700">$20k+ earned</span>
                                    </div>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-lg font-bold text-gray-900">${bid.price}</div>
                                <div className="text-xs text-gray-500">Proposed Bid</div>
                            </div>
                        </div>

                        <div className="mt-4 bg-gray-50 p-4 rounded-lg text-gray-700 text-sm leading-relaxed border border-gray-100">
                            <span className="font-bold text-gray-900 block mb-1">Cover Letter:</span>
                            {bid.message}
                        </div>

                        <div className="mt-4 flex justify-between items-center pt-4 border-t border-gray-100">
                            <div className="text-xs text-gray-400">
                                Submitted {new Date(bid.createdAt).toLocaleDateString()}
                            </div>
                            <div>
                                {gigStatus === 'open' && bid.status === 'pending' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => onHire(bid._id)}
                                            className="btn-primary rounded-full px-6 py-2 text-sm font-bold"
                                        >
                                            Hire Freelancer
                                        </button>
                                    </div>
                                )}
                                {bid.status === 'hired' && (
                                    <span className="bg-[#14a800] text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-sm">Hired</span>
                                )}
                                {bid.status === 'rejected' && (
                                    <span className="bg-[#14a800] text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-sm">Declined</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BidList;
