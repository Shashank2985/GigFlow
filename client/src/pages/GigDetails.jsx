import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getGigById, reset } from '../store/gig.slice';
import BidForm from '../components/BidForm';
import BidList from '../components/BidList';
import ProposalsSidebar from '../components/ProposalsSidebar';
import ChatBox from '../components/ChatBox';

const GigDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch();

    const { currentGig, isLoading, isError, message } = useSelector((state) => state.gig);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getGigById(id));
    }, [dispatch, id]);

    if (isLoading || !currentGig) {
        return <div className="max-w-6xl mx-auto py-10"><div className="h-96 bg-white rounded-2xl animate-pulse"></div></div>;
    }

    if (isError) {
        return <div className="text-center py-10 text-red-500">{message}</div>;
    }

    const isOwner = user && user._id === currentGig.ownerId._id;
    const isFreelancer = user && user._id !== currentGig.ownerId._id;
    const isAssigned = currentGig.status === 'assigned';

    // Check if current freelancer has applied and/or is hired
    const myBid = currentGig.myBid;
    const hasApplied = !!myBid;
    const isHired = myBid && myBid.status === 'hired';

    return (
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-medium text-gray-900 mb-6">{currentGig.title}</h1>

            <div className="flex flex-col lg:flex-row gap-8">

                {/* Main Content */}
                <div className="flex-1">
                    <div className="card p-8 mb-8">
                        {/* Category breadcrumb (fake) */}
                        <div className="text-sm text-upwork-green mb-6 font-medium">
                            Web Development &gt; Front-End Development
                        </div>

                        <div className="prose max-w-none text-gray-800 mb-8 whitespace-pre-wrap leading-relaxed">
                            {currentGig.description}
                        </div>

                        <div className="flex gap-4 border-t border-gray-100 pt-6">
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    ${currentGig.budget}
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">Fixed-price</p>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                    Intermediate
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">Experience Level</p>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                    One-time project
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">Project Type</p>
                            </div>
                        </div>
                    </div>

                    <div className="card p-8 mb-8">
                        <h3 className="text-xl font-medium mb-6">Skills and Expertise</h3>
                        <div className="flex flex-wrap gap-2">
                            {['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'CSS', 'HTML5'].map((tag, idx) => (
                                <span key={idx} className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Proposals Section (Main Content) - Optional but good for detailed view */}
                    {isOwner && (
                        <BidList gigId={id} gigStatus={currentGig.status} />
                    )}

                    {/* ChatBox for Hired Users (Show if owner AND assigned OR if freelancer AND hired) */}
                    {user && currentGig && (
                        (isOwner && isAssigned) ||
                        (isFreelancer && currentGig.myBid && currentGig.myBid.status === 'hired')
                    ) && (
                            <div className="mt-8 mb-8">
                                <ChatBox gigId={id} currentUserId={user._id} />
                            </div>
                        )}
                </div>

                {/* Sidebar */}
                <div className="w-full lg:w-80 shrink-0 space-y-6">
                    {isOwner ? (
                        <ProposalsSidebar gigId={id} gigStatus={currentGig.status} />
                    ) : (
                        <>
                            {/* Actions */}
                            <div className="flex flex-col gap-3">
                                {isFreelancer && !isAssigned && (
                                    <>
                                        <button
                                            disabled={hasApplied}
                                            className={`font-bold py-2.5 rounded-full shadow-sm transition-all text-center ${hasApplied ? 'bg-  [#14a800] text-gray-500 cursor-not-allowed' : 'bg-[#14a800] hover:bg-[#14a800] text-white'}`}
                                            onClick={() => !hasApplied && document.getElementById('bid-form').scrollIntoView({ behavior: 'smooth' })}
                                        >
                                            {hasApplied ? 'Already Placed' : 'Apply Now'}
                                        </button>
                                        <button className="btn-outline rounded-full py-2.5 font-bold flex items-center justify-center gap-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                                            Save Job
                                        </button>
                                    </>
                                )}
                                {isAssigned && !isHired && (
                                    <div className="bg-gray-100 p-4 rounded-xl text-center text-gray-600 font-medium">
                                        Job is no longer open
                                    </div>
                                )}
                                {isAssigned && isHired && (
                                    <div className="bg-green-50 p-4 rounded-xl text-center text-green-700 font-bold border border-green-200">
                                        You are hired!
                                    </div>
                                )}
                            </div>

                            {/* Client Info */}
                            <div className="card p-6">
                                <h3 className="text-lg font-medium mb-4">About the client</h3>
                                <div className="flex items-center gap-1 text-sm mb-4">
                                    <span className="text-upwork-green">
                                        <svg className="w-4 h-4 inline" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                    </span>
                                    <span className="font-medium text-gray-900">Payment verified</span>
                                </div>
                                <div className="flex items-center gap-1 text-sm mb-4">
                                    <span className="text-yellow-500">★★★★★</span>
                                    <span className="text-gray-600">5.00 of 12 reviews</span>
                                </div>
                                <div className="mb-4">
                                    <h4 className="font-bold text-gray-900 text-sm">United States</h4>
                                    <p className="text-gray-500 text-xs text-sm">Austin, Texas 11:42 PM</p>
                                </div>
                                <div className="mb-4">
                                    <h4 className="font-bold text-gray-900 text-sm">15 Jobs posted</h4>
                                    <p className="text-gray-500 text-xs text-sm">80% hire rate, 1 open job</p>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {isFreelancer && !isAssigned && !hasApplied && (
                <div id="bid-form" className="mt-8">
                    <BidForm gigId={id} />
                </div>
            )}

            {isFreelancer && hasApplied && !isHired && (
                <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-xl text-center">
                    <h3 className="text-lg font-medium text-green-800">You have already submitted a proposal for this job</h3>
                    <p className="text-green-600 mt-2">Good luck! We'll notify you if you're hired.</p>
                </div>
            )}
        </div>
    );
};

export default GigDetails;
