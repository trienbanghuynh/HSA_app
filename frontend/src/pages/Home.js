import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const Home = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="row">
            <div className="col-lg-8 mx-auto text-center">
                <div className="hero-section py-5">
                    <h1 className="display-4 mb-4">
                        <i className="fas fa-heartbeat text-primary"></i>
                        Health Savings Account
                    </h1>
                    <p className="lead mb-4">
                        Manage your HSA with ease. Create an account, deposit funds, get a virtual card,
                        and make IRS-qualified medical purchases.
                    </p>

                    {!isAuthenticated ? (
                        <div className="d-grid gap-2 d-md-block">
                            <Link to="/register" className="btn btn-primary btn-lg me-2">
                                <i className="fas fa-user-plus"></i> Get Started
                            </Link>
                            <Link to="/login" className="btn btn-outline-primary btn-lg">
                                <i className="fas fa-sign-in-alt"></i> Sign In
                            </Link>
                        </div>
                    ) : (
                        <div className="d-grid gap-2 d-md-block">
                            <Link to="/dashboard" className="btn btn-primary btn-lg">
                                <i className="fas fa-tachometer-alt"></i> Go to Dashboard
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            <div className="row mt-5">
                <div className="col-lg-3 col-md-6 mb-4">
                    <div className="card h-100 text-center">
                        <div className="card-body">
                            <div className="mb-3">
                                <i className="fas fa-user-plus fa-3x text-primary"></i>
                            </div>
                            <h5 className="card-title">Create Account</h5>
                            <p className="card-text">Register and automatically get your HSA account set up with annual contribution limits.</p>
                        </div>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6 mb-4">
                    <div className="card h-100 text-center">
                        <div className="card-body">
                            <div className="mb-3">
                                <i className="fas fa-plus-circle fa-3x text-success"></i>
                            </div>
                            <h5 className="card-title">Deposit Funds</h5>
                            <p className="card-text">Add virtual funds to your HSA account while respecting IRS contribution limits.</p>
                        </div>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6 mb-4">
                    <div className="card h-100 text-center">
                        <div className="card-body">
                            <div className="mb-3">
                                <i className="fas fa-credit-card fa-3x text-info"></i>
                            </div>
                            <h5 className="card-title">Get Virtual Card</h5>
                            <p className="card-text">Issue a virtual debit card linked to your HSA for making qualified purchases.</p>
                        </div>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6 mb-4">
                    <div className="card h-100 text-center">
                        <div className="card-body">
                            <div className="mb-3">
                                <i className="fas fa-shopping-cart fa-3x text-warning"></i>
                            </div>
                            <h5 className="card-title">Make Purchases</h5>
                            <p className="card-text">Use your HSA card for IRS-qualified medical expenses with automatic validation.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row mt-5">
                <div className="col-lg-8 mx-auto">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0">
                                <i className="fas fa-info-circle"></i> About HSA
                            </h5>
                        </div>
                        <div className="card-body">
                            <p>
                                A Health Savings Account (HSA) is a tax-advantaged savings account designed to help individuals
                                save for qualified medical expenses. Key benefits include:
                            </p>
                            <ul>
                                <li><strong>Tax-deductible contributions:</strong> Reduce your taxable income</li>
                                <li><strong>Tax-free growth:</strong> Your money grows without being taxed</li>
                                <li><strong>Tax-free withdrawals:</strong> For qualified medical expenses</li>
                                <li><strong>Portable:</strong> Keep your account when changing jobs</li>
                            </ul>
                            <div className="alert alert-info">
                                <i className="fas fa-exclamation-triangle"></i>
                                <strong> Note:</strong> This is a demonstration application using virtual funds only.
                                No real money is involved in any transactions.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
