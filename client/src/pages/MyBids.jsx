import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getMyBids, reset } from '../store/bid.slice';
import { Link } from 'react-router-dom';

const MyBids = () => {
    const dispatch = useDispatch();
    const { bids, isLoading, isError, message } = useSelector((state) => state.bid);

    useEffect(() => {
        dispatch(getMyBids());
        // Reset isn't strictly necessary for read-only lists but good practice if errors persist
    }, [dispatch]);

    return (
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-medium text-gray-900 mb-8">My Proposals</h1>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-lg animate-pulse" />)}
                </div>
            ) : isError ? (
                <div className="text-red-500 py-10 text-center">{message}</div>
            ) : bids.length === 0 ? (
                <div className="card p-10 text-center">
                    <p className="text-lg text-gray-600 mb-4">You haven't submitted any proposals yet.</p>
                    <Link to="/" className="btn-primary rounded-full">Find Work</Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bids.map((bid) => (
                        <div key={bid._id} className="card p-6 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="text-sm text-gray-500 mb-1">
                                        Submitted: {new Date(bid.createdAt).toLocaleDateString()}
                                    </div>
                                    <Link to={`/gigs/${bid.gigId._id}`} className="text-xl font-medium text-upwork-green hover:underline">
                                        {bid.gigId.title}
                                    </Link>
                                </div>
                                <div className="text-right">
                                    <div className="text-xl font-bold text-gray-900">${bid.price}</div>
                                    <div className="text-xs text-gray-500">Proposed</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
                                <div className="flex-1">
                                    <p className="text-gray-600 text-sm line-clamp-2">
                                        <span className="font-medium text-gray-900">Cover Letter: </span>
                                        {bid.coverLetter}
                                    </p>
                                </div>
                                <div>
                                    {bid.status === 'pending' && (
                                        <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-sm font-medium">Pending</span>
                                    )}
                                    {bid.status === 'hired' && (
                                        <span className="bg-[#14a800] text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-sm">Hired</span>
                                    )}
                                    {bid.status === 'rejected' && (
                                        <span className="bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-sm font-medium border border-red-100">Declined</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBids;
