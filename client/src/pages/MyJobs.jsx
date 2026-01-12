import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getMyGigs, reset } from '../store/gig.slice';
import { Link } from 'react-router-dom';

const MyJobs = () => {
    const dispatch = useDispatch();
    const { gigs, isLoading, isError, message } = useSelector((state) => state.gig);

    useEffect(() => {
        dispatch(getMyGigs());
        return () => { dispatch(reset()); }
    }, [dispatch]);

    return (
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-medium text-gray-900 mb-8">My Posted Jobs</h1>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-lg animate-pulse" />)}
                </div>
            ) : isError ? (
                <div className="text-red-500 py-10 text-center">{message}</div>
            ) : gigs.length === 0 ? (
                <div className="card p-10 text-center">
                    <p className="text-lg text-gray-600 mb-4">You haven't posted any jobs yet.</p>
                    <Link to="/post-gig" className="btn-primary rounded-full">Post a Job</Link>
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Job Title</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Posted Date</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Budget</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {gigs.map((gig) => (
                                    <tr key={gig._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <Link to={`/gigs/${gig._id}`} className="font-medium text-upwork-green hover:underline">
                                                {gig.title}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(gig.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                            ${gig.budget}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                                ${gig.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {gig.status.charAt(0).toUpperCase() + gig.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link to={`/gigs/${gig._id}`} className="text-sm font-medium text-gray-600 hover:text-upwork-green">
                                                View Proposals
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyJobs;
