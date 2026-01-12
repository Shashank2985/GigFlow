import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createGig, reset } from '../store/gig.slice';

const PostGig = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        budget: '',
    });

    const { title, description, budget } = formData;

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { isLoading, isError, isSuccess, message } = useSelector(
        (state) => state.gig
    );

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }

        if (isSuccess) {
            toast.success('Gig posted successfully!');
            navigate('/');
        }

        dispatch(reset());
    }, [isError, isSuccess, message, navigate, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        dispatch(createGig({ title, description, budget }));
    };

    return (
        <div className="max-w-4xl mx-auto py-10">
            <div className="flex gap-4 items-center mb-8">
                <div className="w-10 h-10 rounded-full bg-upwork-green text-white flex items-center justify-center font-bold">1</div>
                <h1 className="text-3xl font-medium text-gray-900">Post a job</h1>
            </div>

            <div className="card p-10 shadow-sm">
                <form onSubmit={onSubmit}>
                    {/* Step 1: Title */}
                    <div className="mb-8 border-b border-gray-100 pb-8">
                        <label className="block text-gray-900 font-medium mb-2 text-lg">Write a title for your job post</label>
                        <p className="text-sm text-gray-500 mb-4">This helps your job post stand out to the right people. It's the first thing they’ll see, so make it count!</p>
                        <input
                            type="text"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green hover:border-gray-400 transition-colors"
                            id="title"
                            name="title"
                            value={title}
                            onChange={onChange}
                            placeholder="e.g. Build a Responsive Website"
                            required
                        />
                        <div className="mt-2 flex gap-2">
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Example titles</span>
                            <span className="text-xs text-gray-500 py-1">Build me a website, Fix my react app...</span>
                        </div>
                    </div>

                    {/* Step 2: Description */}
                    <div className="mb-8 border-b border-gray-100 pb-8">
                        <label className="block text-gray-900 font-medium mb-2 text-lg">Describe your job</label>
                        <p className="text-sm text-gray-500 mb-4">This is how talent figures out what you need and why you’re great to work with.</p>
                        <textarea
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green hover:border-gray-400 transition-colors h-48 resize-y"
                            id="description"
                            name="description"
                            value={description}
                            onChange={onChange}
                            placeholder="Already have a description? Paste it here!"
                            required
                        ></textarea>
                        <div className="text-right text-xs text-gray-400 mt-1">
                            Min 50 chars
                        </div>
                    </div>

                    {/* Step 3: Budget */}
                    <div className="mb-10">
                        <label className="block text-gray-900 font-medium mb-2 text-lg">Tell us about your budget</label>
                        <p className="text-sm text-gray-500 mb-4">This will help us match you to talent within your range.</p>

                        <div className="flex items-center gap-4">
                            <div className="relative max-w-xs">
                                <span className="absolute left-4 top-3 text-gray-500 font-bold">$</span>
                                <input
                                    type="number"
                                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green hover:border-gray-400 transition-colors font-bold text-gray-900"
                                    id="budget"
                                    name="budget"
                                    value={budget}
                                    onChange={onChange}
                                    placeholder="1000"
                                    required
                                />
                            </div>
                            <span className="text-gray-500 font-medium">/ Fixed Price</span>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 border-t border-gray-100 pt-6">
                        <button
                            type="button"
                            className="btn-outline rounded-full px-8 py-2.5 font-bold"
                            onClick={() => navigate('/')}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary rounded-full px-8 py-2.5 font-bold shadow-md hover:shadow-lg disabled:opacity-70"
                        >
                            {isLoading ? 'Posting...' : 'Post Job Now'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PostGig;
