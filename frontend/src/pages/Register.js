import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import Alert from '../components/Alert';

const Register = () => {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        terms: false
    });
    const [alert, setAlert] = useState(null);
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.terms) {
            setAlert({ type: 'error', message: 'Please agree to the terms' });
            return;
        }

        setLoading(true);
        setAlert(null);

        const result = await register({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            password: formData.password
        });

        setLoading(false);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setAlert({ type: 'error', message: result.message });
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-header">
                        <h4 className="mb-0">
                            <i className="fas fa-user-plus"></i> Create Your HSA Account
                        </h4>
                    </div>
                    <div className="card-body">
                        {alert && (
                            <Alert
                                type={alert.type}
                                message={alert.message}
                                onClose={() => setAlert(null)}
                            />
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="first_name" className="form-label">First Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="first_name"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="last_name" className="form-label">Last Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="last_name"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <div className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="terms"
                                        name="terms"
                                        checked={formData.terms}
                                        onChange={handleChange}
                                        required
                                    />
                                    <label className="form-check-label" htmlFor="terms">
                                        I agree that this is a demonstration application using virtual funds only
                                    </label>
                                </div>
                            </div>

                            <div className="d-grid">
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Creating Account...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-user-plus"></i> Create Account
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <hr />

                        <div className="text-center">
                            <p className="mb-0">
                                Already have an account?
                                <Link to="/login"> Sign in here</Link>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card mt-4">
                    <div className="card-header">
                        <h6 className="mb-0">
                            <i className="fas fa-info-circle"></i> What happens next?
                        </h6>
                    </div>
                    <div className="card-body">
                        <ol className="mb-0">
                            <li>Your user account will be created</li>
                            <li>An HSA account will be automatically set up</li>
                            <li>You'll be able to deposit funds (up to $5,000 annually)</li>
                            <li>You can issue a virtual debit card</li>
                            <li>Start making qualified medical purchases</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
