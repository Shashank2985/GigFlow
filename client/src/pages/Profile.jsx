
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, reset } from '../store/auth.slice';
import { toast } from 'react-toastify';

const Profile = () => {
    const dispatch = useDispatch();
    const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

    const [activeSection, setActiveSection] = useState(null); // 'personal', 'education', 'experience', 'skills'
    const [editIndex, setEditIndex] = useState(null); // For editing specific array items
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }
        if (isSuccess && activeSection) {
            toast.success('Profile updated');
            handleCancel();
        }
        dispatch(reset());
    }, [isError, isSuccess, message, dispatch]);

    const handleEditClick = (section, index = null) => {
        // Prevent opening another form if one is open? Or just switch. Switching is fine.
        setActiveSection(section);
        setEditIndex(index);

        if (section === 'personal') {
            setFormData({
                name: user.name || '',
                title: user.title || '',
                bio: user.bio || '',
            });
        } else if (section === 'skills') {
            setFormData({
                skills: user.skills ? user.skills.join(', ') : '',
            });
        } else if (section === 'education') {
            if (index !== null) {
                setFormData(user.education[index]);
            } else {
                setFormData({ degree: '', college: '', startYear: '', endYear: '' });
            }
        } else if (section === 'experience') {
            if (index !== null) {
                setFormData(user.experience[index]);
            } else {
                setFormData({ role: '', company: '', startDate: '', endDate: '', description: '' });
            }
        }
    };

    const handleCancel = () => {
        setActiveSection(null);
        setEditIndex(null);
        setFormData({});
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
        let updatedData = {};

        if (activeSection === 'personal') {
            updatedData = { ...user, ...formData };
        } else if (activeSection === 'skills') {
            const skillsArray = formData.skills.split(',').map(s => s.trim()).filter(s => s);
            updatedData = { ...user, skills: skillsArray };
        } else if (activeSection === 'education') {
            const newEducation = [...(user.education || [])];
            if (editIndex !== null) {
                newEducation[editIndex] = formData;
            } else {
                newEducation.push(formData);
            }
            updatedData = { ...user, education: newEducation };
        } else if (activeSection === 'experience') {
            const newExperience = [...(user.experience || [])];
            if (editIndex !== null) {
                newExperience[editIndex] = formData;
            } else {
                newExperience.push(formData);
            }
            updatedData = { ...user, experience: newExperience };
        }

        dispatch(updateProfile(updatedData));
    };

    const handleDelete = (section, index) => {
        if (confirm('Are you sure you want to delete this item?')) {
            let updatedData = {};
            if (section === 'education') {
                const newEducation = user.education.filter((_, i) => i !== index);
                updatedData = { ...user, education: newEducation };
            } else if (section === 'experience') {
                const newExperience = user.experience.filter((_, i) => i !== index);
                updatedData = { ...user, experience: newExperience };
            }
            dispatch(updateProfile(updatedData));
        }
    };

    // Reusable Form Components
    const renderActionButtons = () => (
        <div className="flex justify-end gap-3 mt-4">
            <button onClick={handleCancel} className="px-6 py-2 rounded-full font-bold text-gray-500 hover:bg-gray-100 transition-colors">
                Cancel
            </button>
            <button onClick={handleSave} className="btn-primary rounded-full px-8 py-2 font-bold shadow-md">
                Save
            </button>
        </div>
    );

    if (!user) return null;

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-medium text-gray-900 mb-8 text-center md:text-left">Details</h1>

            <div className="grid grid-cols-1 gap-6">

                {/* Personal Details */}
                <div className="card p-6 md:p-8">
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide">Personal Details</h2>
                        {activeSection !== 'personal' && (
                            <button onClick={() => handleEditClick('personal')} className="text-upwork-green font-medium hover:underline flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                Edit
                            </button>
                        )}
                    </div>

                    {activeSection === 'personal' ? (
                        <div className="animate-fade-in space-y-4 max-w-2xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="Enter your full name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Professional Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="e.g., Full Stack Developer"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all h-32"
                                    placeholder="Tell us about yourself and your professional background..."
                                />
                            </div>
                            {renderActionButtons()}
                        </div>
                    ) : (
                        <div className="flex flex-col md:flex-row gap-6 items-start">
                            <div className="w-20 h-20 rounded-full bg-[#14a800] text-white flex-shrink-0 flex items-center justify-center text-3xl font-bold">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900">{user.name}</h3>
                                <p className="text-gray-600 text-lg">{user.title}</p>
                                <p className="text-gray-500 text-sm mt-1">{user.email}</p>
                                <p className="text-gray-700 mt-4 whitespace-pre-wrap">{user.bio}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Education */}
                <div className="card p-6 md:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide">Education</h2>
                        {activeSection !== 'education' && (
                            <button onClick={() => handleEditClick('education')} className="text-upwork-green font-medium hover:underline flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                                Add Education
                            </button>
                        )}
                    </div>

                    {/* Add Form (Inline at top) */}
                    {activeSection === 'education' && editIndex === null && (
                        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200 animate-fade-in space-y-4">
                            <h3 className="font-bold text-gray-800">Add Education</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                                    <input
                                        type="text"
                                        name="degree"
                                        value={formData.degree || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="e.g., B.Tech Computer Science"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">College/University</label>
                                    <input
                                        type="text"
                                        name="college"
                                        value={formData.college || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="e.g., MIT"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Year</label>
                                    <input
                                        type="date"
                                        name="startYear"
                                        value={formData.startYear || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Year</label>
                                    <input
                                        type="date"
                                        name="endYear"
                                        value={formData.endYear || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                    />
                                </div>
                            </div>
                            {renderActionButtons()}
                        </div>
                    )}

                    <div className="space-y-6">
                        {user.education && user.education.length > 0 ? (
                            user.education.map((edu, index) => (
                                <React.Fragment key={index}>
                                    {activeSection === 'education' && editIndex === index ? (
                                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 animate-fade-in space-y-4">
                                            <h3 className="font-bold text-gray-800">Edit Education</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                                                    <input
                                                        type="text"
                                                        name="degree"
                                                        value={formData.degree || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                        placeholder="e.g., B.Tech Computer Science"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">College/University</label>
                                                    <input
                                                        type="text"
                                                        name="college"
                                                        value={formData.college || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                        placeholder="e.g., MIT"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Year</label>
                                                    <input
                                                        type="date"
                                                        name="startYear"
                                                        value={formData.startYear || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Year</label>
                                                    <input
                                                        type="date"
                                                        name="endYear"
                                                        value={formData.endYear || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                    />
                                                </div>
                                            </div>
                                            {renderActionButtons()}
                                        </div>
                                    ) : (
                                        <div className="flex justify-between group">
                                            <div>
                                                <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                                                <p className="text-gray-700">{edu.college}</p>
                                                <p className="text-sm text-gray-500">{edu.startYear} - {edu.endYear}</p>
                                            </div>
                                            <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEditClick('education', index)} className="text-gray-500 hover:text-upwork-green">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                                </button>
                                                <button onClick={() => handleDelete('education', index)} className="text-gray-500 hover:text-red-500">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </React.Fragment>
                            ))
                        ) : (
                            activeSection !== 'education' && <p className="text-gray-500 italic">No education details added.</p>
                        )}
                    </div>
                </div>

                {/* Work Experience */}
                <div className="card p-6 md:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide">Work Experience</h2>
                        {activeSection !== 'experience' && (
                            <button onClick={() => handleEditClick('experience')} className="text-upwork-green font-medium hover:underline flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                                Add Job
                            </button>
                        )}
                    </div>

                    {/* Add Form (Inline at top) */}
                    {activeSection === 'experience' && editIndex === null && (
                        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200 animate-fade-in space-y-4">
                            <h3 className="font-bold text-gray-800">Add Job</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Role</label>
                                    <input
                                        type="text"
                                        name="role"
                                        value={formData.role || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="e.g., Senior Developer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                                    <input
                                        type="text"
                                        name="company"
                                        value={formData.company || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                        placeholder="e.g., Google Inc."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={formData.endDate || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all h-24"
                                    placeholder="Describe your role and responsibilities..."
                                />
                            </div>
                            {renderActionButtons()}
                        </div>
                    )}

                    <div className="space-y-6">
                        {user.experience && user.experience.length > 0 ? (
                            user.experience.map((exp, index) => (
                                <React.Fragment key={index}>
                                    {activeSection === 'experience' && editIndex === index ? (
                                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 animate-fade-in space-y-4">
                                            <h3 className="font-bold text-gray-800">Edit Job</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Role</label>
                                                    <input
                                                        type="text"
                                                        name="role"
                                                        value={formData.role || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                        placeholder="e.g., Senior Developer"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                                                    <input
                                                        type="text"
                                                        name="company"
                                                        value={formData.company || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                        placeholder="e.g., Google Inc."
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                                    <input
                                                        type="date"
                                                        name="startDate"
                                                        value={formData.startDate || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                                    <input
                                                        type="date"
                                                        name="endDate"
                                                        value={formData.endDate || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                                <textarea
                                                    name="description"
                                                    value={formData.description || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-upwork-green bg-white transition-all h-24"
                                                    placeholder="Describe your role and responsibilities..."
                                                />
                                            </div>
                                            {renderActionButtons()}
                                        </div>
                                    ) : (
                                        <div className="flex justify-between group">
                                            <div>
                                                <h3 className="font-bold text-gray-900">{exp.role}</h3>
                                                <p className="text-gray-700">{exp.company}</p>
                                                <p className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</p>
                                                <p className="text-gray-600 mt-1 text-sm">{exp.description}</p>
                                            </div>
                                            <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEditClick('experience', index)} className="text-gray-500 hover:text-upwork-green">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                                </button>
                                                <button onClick={() => handleDelete('experience', index)} className="text-gray-500 hover:text-red-500">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </React.Fragment>
                            ))
                        ) : (
                            activeSection !== 'experience' && <p className="text-gray-500 italic">No work experience added.</p>
                        )}
                    </div>
                </div>

                {/* Skills */}
                <div className="card p-6 md:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-gray-600 uppercase tracking-wide">Skills</h2>
                        {activeSection !== 'skills' && (
                            <button onClick={() => handleEditClick('skills')} className="text-upwork-green font-medium hover:underline flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                Edit
                            </button>
                        )}
                    </div>
                    {activeSection === 'skills' ? (
                        <div className="animate-fade-in space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                                <input
                                    type="text"
                                    name="skills"
                                    value={formData.skills || ''}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-upwork-green focus:border-transparent bg-white"
                                    placeholder="e.g. React, Node.js, Design"
                                />
                            </div>
                            {renderActionButtons()}
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {user.skills && user.skills.length > 0 ? (
                                user.skills.map((skill, index) => (
                                    <span key={index} className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p className="text-gray-500 italic">No skills added.</p>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Profile;
