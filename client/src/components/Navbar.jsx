import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../store/auth.slice';

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const onLogout = () => {
        dispatch(logout());
        dispatch(reset());
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="flex justify-between items-center h-[64px]">
                    {/* Logo & Search */}
                    <div className="flex items-center gap-8">
                        <Link to="/" className="text-2xl font-bold tracking-tighter text-[#14a800] pb-1">
                            GigFlow
                        </Link>

                        {user && (
                            <div className="hidden md:flex items-center gap-6">
                                <Link to="/" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">Find Work</Link>
                                <Link to="/my-jobs" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">My Jobs</Link>
                                <Link to="/my-bids" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">My Proposals</Link>
                                <Link to="/saved-jobs" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">Saved Jobs</Link>
                                <Link to="/reports" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">Reports</Link>
                                <Link to="/messages" className="text-sm font-medium text-gray-600 hover:text-[#14a800]">Messages</Link>
                            </div>
                        )}
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-4">
                        {/* Search Bar (Fake) */}
                        <div className="hidden lg:flex items-center bg-gray-100 rounded-full px-4 py-2 w-64 border hover:border-gray-300 transition-colors ml-4">
                            <svg className="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            <input type="text" placeholder="Search" className="bg-transparent border-none text-sm focus:outline-none w-full text-gray-700" />
                        </div>

                        {user ? (
                            <div className="flex items-center gap-4">
                                <Link to="/post-gig" className="hidden sm:block text-sm font-medium text-[#14a800] hover:underline">
                                    Post a Gig
                                </Link>
                                <div className="relative group">
                                    <button className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-[#14a800] text-white flex items-center justify-center font-bold text-sm">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                    </button>
                                    {/* Dropdown */}
                                    <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <div className="p-4 border-b border-gray-100">
                                            <p className="font-medium text-gray-900 truncate">{user.name}</p>
                                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                        </div>
                                        <div className="py-2 border-b border-gray-100">
                                            <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#14a800]">
                                                My Profile
                                            </Link>
                                            <Link to="/saved-jobs" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#14a800]">
                                                Saved Jobs
                                            </Link>
                                        </div>
                                        <div className="py-2">
                                            <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                                                Log Out
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-[#14a800]">Log In</Link>
                                <Link to="/register" className="bg-[#14a800] hover:bg-[#108a00] text-white text-sm font-medium px-5 py-2 rounded-full transition-colors">Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
