import React from 'react';
import { Link } from 'react-router-dom';

import { useDispatch, useSelector } from 'react-redux';
import { toggleSavedGig } from '../store/auth.slice';

const GigCard = ({ gig }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    // Check if current gig is in user's savedGigs
    // Important: User's savedGigs might be strings or objects (if populated). Handle both.
    const isSaved = user?.savedGigs?.some(saved =>
        (typeof saved === 'string' ? saved : saved._id) === gig._id
    );

    const handleToggleSave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (user) {
            dispatch(toggleSavedGig(gig._id));
        }
    };

    return (
        <div className="card p-6 mb-4 hover:bg-gray-50 transition-colors group cursor-pointer relative">
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <Link to={`/gigs/${gig._id}`}>
                        <h3 className="text-xl font-medium text-gray-900 group-hover:text-upwork-green group-hover:underline mb-1">
                            {gig.title}
                        </h3>
                    </Link>
                    <div className="text-xs text-gray-500 mb-4">
                        Posted {new Date(gig.createdAt).toLocaleDateString()}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleToggleSave}
                        title={isSaved ? "Unsave Job" : "Save Job"}
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors
                        ${isSaved ? 'bg-[#14a800] border-[#14a800] text-white' : 'border-gray-300 text-gray-400 hover:bg-gray-100 hover:text-[#14a800]'}`}
                    >
                        <svg className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                    </button>
                    <button className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-red-500 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"></path></svg>
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                <span className="font-medium text-gray-900">Fixed-price</span>
                <span>-</span>
                <span className="font-medium text-gray-900">${gig.budget}</span>
                <span>-</span>
                <span>Intermediate</span>
                <span>-</span>
                <span>Est. Time: 1 to 3 months</span>
            </div>

            <div className="mb-4">
                <p className="text-gray-700 line-clamp-3 text-sm leading-relaxed">{gig.description}</p>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                {['React', 'Node.js', 'MongoDB'].map((tag, idx) => (
                    <span key={idx} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-gray-200 transition-colors cursor-pointer">
                        {tag}
                    </span>
                ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1 text-blue-600 font-medium">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                    Payment verified
                </span>
                <span className="flex text-yellow-500">
                    ★★★★★
                </span>
                <span className="text-gray-400">$10k+ spent</span>
                <span className="text-gray-400">United States</span>
            </div>
        </div>
    );
};

export default GigCard;
