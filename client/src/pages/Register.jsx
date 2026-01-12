import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { register, reset } from '../store/auth.slice';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const { name, email, password, confirmPassword } = formData;

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user, isLoading, isError, isSuccess, message } = useSelector(
        (state) => state.auth
    );

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }

        if (isSuccess || user) {
            navigate('/');
        }

        dispatch(reset());
    }, [user, isError, isSuccess, message, navigate, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
        } else {
            const userData = {
                name,
                email,
                password,
            };
            dispatch(register(userData));
        }
    };

    return (
        <div className="min-h-[90vh] flex flex-col justify-center items-center py-10 bg-[#f2f7f2]">
            <div className="w-full max-w-lg bg-white p-10 rounded-2xl shadow border border-gray-200">
                <h2 className="text-3xl font-medium text-center mb-8 text-gray-900">Sign up to find work you love</h2>

                <form onSubmit={onSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <input
                                type="text"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent transition-all"
                                id="name"
                                name="name"
                                value={name}
                                placeholder="First Name"
                                onChange={onChange}
                                required
                            />
                        </div>
                        <div>
                            <input
                                type="text"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent transition-all"
                                placeholder="Last Name"
                            // Just layout, in reality we'd append or split. Using name for simple implementation.
                            />
                        </div>
                    </div>

                    <div>
                        <input
                            type="email"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent transition-all"
                            id="email"
                            name="email"
                            value={email}
                            placeholder="Work Email Address"
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent transition-all"
                            id="password"
                            name="password"
                            value={password}
                            placeholder="Password (8 or more characters)"
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upwork-green focus:border-transparent transition-all"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={confirmPassword}
                            placeholder="Confirm Password"
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="flex items-start gap-2 text-xs text-gray-500 my-4">
                        <input type="checkbox" className="mt-1" required />
                        <span>Yes, I understand and agree to the GigFlow Terms of Service, including the User Agreement and Privacy Policy.</span>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-upwork-green hover:bg-upwork-green-hover text-white font-bold py-2.5 rounded-full transition duration-300 shadow-md transform active:scale-95 disabled:opacity-70"
                    >
                        {isLoading ? 'Creating Account...' : 'Create my account'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-gray-600">Already have an account? <Link to="/login" className="text-upwork-green font-bold hover:underline">Log In</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Register;
