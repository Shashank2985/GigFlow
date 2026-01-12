import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getUserById, resetUser } from '../store/user.slice';

const PublicProfile = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { currentUser, isLoading, isError, message } = useSelector((state) => state.user);

    useEffect(() => {
        dispatch(getUserById(id));
        return () => {
            dispatch(resetUser());
        };
    }, [dispatch, id]);

    if (isLoading) {
        return <div className="max-w-6xl mx-auto py-10"><div className="h-96 bg-white rounded-2xl animate-pulse"></div></div>;
    }

    if (isError) {
        return <div className="text-center py-10 text-red-500">{message}</div>;
    }

    if (!currentUser) {
        return null;
    }

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-medium text-gray-900 mb-8 text-center md:text-left">Profile</h1>

            <div className="grid grid-cols-1 gap-6">

                {/* Personal Details */}
                <div className="card p-6 md:p-8">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        <div className="w-20 h-20 rounded-full bg-[#14a800] text-white flex-shrink-0 flex items-center justify-center text-3xl font-bold">
                            {currentUser.name && currentUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900">{currentUser.name}</h3>
                            <p className="text-gray-600 text-lg">{currentUser.title}</p>
                            <p className="text-gray-500 text-sm mt-1">{currentUser.email}</p>
                            <p className="text-gray-700 mt-4 whitespace-pre-wrap">{currentUser.bio}</p>
                        </div>
                    </div>
                </div>

                {/* Education */}
                <div className="card p-6 md:p-8">
                    <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide mb-6">Education</h2>
                    <div className="space-y-6">
                        {currentUser.education && currentUser.education.length > 0 ? (
                            currentUser.education.map((edu, index) => (
                                <div key={index} className="flex justify-between group">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                                        <p className="text-gray-700">{edu.college}</p>
                                        <p className="text-sm text-gray-500">{edu.startYear} - {edu.endYear}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">No education details added.</p>
                        )}
                    </div>
                </div>

                {/* Work Experience */}
                <div className="card p-6 md:p-8">
                    <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide mb-6">Work Experience</h2>
                    <div className="space-y-6">
                        {currentUser.experience && currentUser.experience.length > 0 ? (
                            currentUser.experience.map((exp, index) => (
                                <div key={index} className="flex justify-between group">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{exp.role}</h3>
                                        <p className="text-gray-700">{exp.company}</p>
                                        <p className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</p>
                                        <p className="text-gray-600 mt-1 text-sm">{exp.description}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">No work experience added.</p>
                        )}
                    </div>
                </div>

                {/* Skills */}
                <div className="card p-6 md:p-8">
                    <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide mb-6">Skills</h2>
                    <div className="flex flex-wrap gap-2">
                        {currentUser.skills && currentUser.skills.length > 0 ? (
                            currentUser.skills.map((skill, index) => (
                                <span key={index} className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
                                    {skill}
                                </span>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">No skills added.</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PublicProfile;
