import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { placeBid } from '../store/bid.slice';
import { toast } from 'react-toastify';

const BidForm = ({ gigId }) => {
    const [formData, setFormData] = useState({
        message: '',
        price: '',
    });

    const { message, price } = formData;
    const dispatch = useDispatch();

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (!message || !price) {
            toast.error('Please fill in all fields');
            return;
        }
        dispatch(placeBid({ gigId, message, price }))
            .unwrap()
            .then(() => {
                toast.success('Proposal submitted successfully');
                setFormData({ message: '', price: '' });
            })
            .catch((err) => toast.error(err));
    };

    return (
        <div className="card p-8 border-t-8 border-t-upwork-green">
            <h3 className="text-2xl font-medium mb-6">Submit a Proposal</h3>
            <form onSubmit={onSubmit}>
                <div className="mb-6">
                    <label className="block text-gray-900 font-medium mb-2">Bid Amount</label>
                    <div className="relative max-w-xs">
                        <span className="absolute left-4 top-2 text-gray-500">$</span>
                        <input
                            type="number"
                            name="price"
                            value={price}
                            onChange={onChange}
                            className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green hover:border-gray-400 transition-colors"
                            placeholder="0.00"
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Total amount the client will see on your proposal</p>
                </div>

                <div className="mb-8">
                    <label className="block text-gray-900 font-medium mb-2">Cover Letter</label>
                    <textarea
                        name="message"
                        value={message}
                        onChange={onChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green hover:border-gray-400 transition-colors h-48 resize-y"
                        placeholder="Describe your relevant experience, approach to this project, and why you are the best fit..."
                    ></textarea>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        className="btn-primary rounded-full px-8 py-2.5 font-bold shadow-md hover:shadow-lg transform active:scale-95 transition-all"
                    >
                        Send for 2 Connects
                    </button>
                    <button
                        type="button"
                        className="text-upwork-green font-medium hover:underline px-4 py-2"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BidForm;
