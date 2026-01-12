import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getGigs, reset } from '../store/gig.slice';
import GigCard from '../components/GigCard';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { gigs, isLoading, isError, message } = useSelector((state) => state.gig);
    const { user } = useSelector((state) => state.auth);

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        dispatch(getGigs(searchTerm));
        return () => { dispatch(reset()); }
    }, [dispatch, searchTerm]);

    const handleSearch = (e) => {
        e.preventDefault();
        dispatch(getGigs(searchTerm));
    };

    return (
        <div className="flex gap-6 max-w-7xl mx-auto">
            {/* Main Feed */}
            <div className="flex-1">
                <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
                    <h2 className="text-2xl font-medium mb-4">Jobs you might like</h2>
                    <div className="flex gap-4">
                        <span className="text-sm font-medium text-upwork-green border-b-2 border-upwork-green pb-2 cursor-pointer">Best Matches</span>
                        <span className="text-sm font-medium text-gray-500 hover:text-gray-700 cursor-pointer">Most Recent</span>
                        <Link to="/saved-jobs" className="text-sm font-medium text-gray-500 hover:text-gray-700 cursor-pointer">Saved Jobs</Link>
                    </div>
                </div>

                {/* Search in Feed - Mobile/Small view mainly or supplementary */}
                <form onSubmit={handleSearch} className="mb-6 relative">
                    <input
                        type="text"
                        placeholder="Search for jobs"
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </form>

                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : isError ? (
                    <div className="text-center py-10 text-red-500">{message}</div>
                ) : (
                    <div className="space-y-0 text-left">
                        {gigs.length > 0 ? (
                            gigs.map((gig) => <GigCard key={gig._id} gig={gig} />)
                        ) : (
                            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                                <p className="text-gray-500 text-lg">No jobs found matching your criteria.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Right Sidebar */}
            <div className="hidden lg:block w-80 shrink-0">
                {/* Profile Summary */}
                <div className="card p-6 mb-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-upwork-green text-white flex items-center justify-center font-bold text-xl">
                            {user ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 truncate w-40">{user?.name}</h3>
                            <p className="text-xs text-gray-500">Software Developer</p>
                        </div>
                    </div>
                    <Link to="/profile" className="text-upwork-green font-bold text-sm hover:underline">Complete your profile</Link>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Connects</span>
                            <span className="text-sm font-medium text-gray-900">140</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Availability badge</span>
                            <span className="text-sm font-medium text-gray-900">Off</span>
                        </div>
                    </div>
                </div>

                {/* Promo */}
                <div className="card p-6 mb-6 bg-green-50 border-none">
                    <h3 className="font-bold text-gray-900 mb-2">Get verified</h3>
                    <p className="text-sm text-gray-600 mb-4">Join the top 1% of talent on GigFlow.</p>
                    <button className="btn-outline bg-[#14a800] w-full text-sm">Apply Now</button>
                </div>

                <div className="text-xs text-gray-400">
                    &copy; 2026 GigFlow Global Inc.
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
