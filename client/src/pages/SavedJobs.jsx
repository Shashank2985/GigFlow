import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getSavedGigs } from '../api/auth.api'; // Importing directly as we just need a simple fetch for this specific page, or could create a thunk
import GigCard from '../components/GigCard';
import { Link } from 'react-router-dom';

const SavedJobs = () => {
    const [savedGigs, setSavedGigs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSavedGigs = async () => {
            try {
                const data = await getSavedGigs();
                setSavedGigs(data);
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSavedGigs();
    }, []);

    // Helper to remove from list instantly if unsaved from the card
    // However, GigCard handles the toggle redux action. 
    // This local state list won't auto-update if we just toggle the ID in redux.
    // For a robust implementation, we might want to reload or filter out locally.
    // For now, simpler: user sees the state change on the button.

    return (
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-medium text-gray-900 mb-8">Saved Jobs</h1>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse" />)}
                </div>
            ) : savedGigs.length === 0 ? (
                <div className="card p-10 text-center">
                    <p className="text-lg text-gray-600 mb-4">No saved jobs yet.</p>
                    <Link to="/" className="btn-primary rounded-full">Find Work</Link>
                </div>
            ) : (
                <div className="space-y-0">
                    {savedGigs.map((gig) => (
                        <GigCard key={gig._id} gig={gig} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default SavedJobs;
