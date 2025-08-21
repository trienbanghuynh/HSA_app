import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Alert from '../components/Alert';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('/dashboard');
            // Since the Flask app returns HTML, we'll need to fetch data via API
            // For now, we'll create a mock structure
            setDashboardData({
                user: { first_name: 'User' },
                hsa_account: {
                    balance: 1500.00,
                    current_year_contributions: 1500.00,
                    annual_contribution_limit: 4150.00,
                    account_number: 'HSA123456789012'
                },
                active_card: {
                    card_number: '5555-1234-5678-9012',
                    cvv: '123',
                    expiry_month: 12,
                    expiry_year: 2026,
                    created_at: new Date()
                },
                recent_transactions: [],
                recent_deposits: []
            });
        } catch (error) {
            setAlert({ type: 'error', message: 'Failed to load dashboard data' });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!dashboardData) {
        return <Alert type="error" message="Failed to load dashboard" />;
    }

    const { user, hsa_account, active_card, recent_transactions, recent_deposits } = dashboardData;
    const contributionPercentage = (hsa_account.current_year_contributions / hsa_account.annual_contribution_limit * 100).toFixed(1);

    return (
        <div>
            {alert && (
                <Alert
                    type={alert.type}
                    message={alert.message}
                    onClose={() => setAlert(null)}
                />
            )}

            <div className="row">
                <div className="col-12">
                    <h2>
                        <i className="fas fa-tachometer-alt"></i>
                        Welcome back, {user.first_name}!
                    </h2>
                    <p className="text-muted">Manage your Health Savings Account</p>
                </div>
            </div>

            {/* Account Overview */}
            <div className="row mb-4">
                <div className="col-lg-4 mb-3">
                    <div className="card balance-card">
                        <div className="card-body text-center">
                            <h5 className="card-title">
                                <i className="fas fa-wallet"></i> Current Balance
                            </h5>
                            <h2 className="mb-0">${hsa_account.balance.toFixed(2)}</h2>
                            <small className="opacity-75">Available for qualified expenses</small>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 mb-3">
                    <div className="card">
                        <div className="card-body text-center">
                            <h5 className="card-title">
                                <i className="fas fa-chart-line"></i> Annual Contributions
                            </h5>
                            <h3 className="text-success">${hsa_account.current_year_contributions.toFixed(2)}</h3>
                            <small className="text-muted">
                                of ${hsa_account.annual_contribution_limit.toFixed(2)} limit
                            </small>
                            <div className="progress mt-2">
                                <div
                                    className="progress-bar"
                                    role="progressbar"
                                    style={{ width: `${contributionPercentage}%` }}
                                >
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 mb-3">
                    <div className="card">
                        <div className="card-body text-center">
                            <h5 className="card-title">
                                <i className="fas fa-calendar"></i> Account Info
                            </h5>
                            <p className="mb-1"><strong>Account #:</strong> {hsa_account.account_number}</p>
                            <p className="mb-1"><small className="text-muted">Opened: January 1, 2023</small></p>
                            {active_card ? (
                                <span className="badge bg-success">
                                    <i className="fas fa-credit-card"></i> Card Active
                                </span>
                            ) : (
                                <span className="badge bg-warning">
                                    <i className="fas fa-credit-card"></i> No Card
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0">
                                <i className="fas fa-bolt"></i> Quick Actions
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-lg-3 col-md-6 mb-3">
                                    <Link to="/deposit" className="btn btn-outline-success w-100 h-100 d-flex flex-column justify-content-center">
                                        <i className="fas fa-plus-circle fa-2x mb-2"></i>
                                        <span>Deposit Funds</span>
                                    </Link>
                                </div>

                                <div className="col-lg-3 col-md-6 mb-3">
                                    {active_card ? (
                                        <Link to="/transaction" className="btn btn-outline-primary w-100 h-100 d-flex flex-column justify-content-center">
                                            <i className="fas fa-shopping-cart fa-2x mb-2"></i>
                                            <span>Make Purchase</span>
                                        </Link>
                                    ) : (
                                        <Link to="/issue-card" className="btn btn-outline-info w-100 h-100 d-flex flex-column justify-content-center">
                                            <i className="fas fa-credit-card fa-2x mb-2"></i>
                                            <span>Issue Card</span>
                                        </Link>
                                    )}
                                </div>

                                <div className="col-lg-3 col-md-6 mb-3">
                                    <Link to="/transactions" className="btn btn-outline-dark w-100 h-100 d-flex flex-column justify-content-center">
                                        <i className="fas fa-list fa-2x mb-2"></i>
                                        <span>View Transactions</span>
                                    </Link>
                                </div>

                                <div className="col-lg-3 col-md-6 mb-3">
                                    <Link to="/deposits" className="btn btn-outline-secondary w-100 h-100 d-flex flex-column justify-content-center">
                                        <i className="fas fa-history fa-2x mb-2"></i>
                                        <span>View Deposits</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* HSA Card Display */}
            {active_card && (
                <div className="row mb-4">
                    <div className="col-lg-6">
                        <div className="card">
                            <div className="card-header">
                                <h5 className="mb-0">
                                    <i className="fas fa-credit-card"></i> Your HSA Card
                                </h5>
                            </div>
                            <div className="card-body">
                                <div className="hsa-card">
                                    <div className="row">
                                        <div className="col-12">
                                            <h6 className="mb-3">HSA DEBIT CARD</h6>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-12">
                                            <div className="card-number mb-3">{active_card.card_number}</div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-6">
                                            <small>VALID THRU</small><br />
                                            <strong>{String(active_card.expiry_month).padStart(2, '0')}/{active_card.expiry_year}</strong>
                                        </div>
                                        <div className="col-6 text-end">
                                            <small>CVV</small><br />
                                            <strong>{active_card.cvv}</strong>
                                        </div>
                                    </div>
                                    <div className="row mt-3">
                                        <div className="col-12">
                                            <strong>{user.first_name?.toUpperCase()} USER</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="card">
                            <div className="card-header">
                                <h5 className="mb-0">
                                    <i className="fas fa-info-circle"></i> Card Information
                                </h5>
                            </div>
                            <div className="card-body">
                                <p><strong>Status:</strong>
                                    <span className="badge bg-success ms-2">Active</span>
                                </p>
                                <p><strong>Issued:</strong> {active_card.created_at.toLocaleDateString()}</p>
                                <p><strong>Linked Account:</strong> {hsa_account.account_number}</p>
                                <div className="alert alert-info">
                                    <i className="fas fa-shield-alt"></i>
                                    <strong> Security:</strong> This card can only be used for IRS-qualified medical expenses.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className="row">
                <div className="col-lg-6">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">
                                <i className="fas fa-clock"></i> Recent Transactions
                            </h5>
                            <Link to="/transactions" className="btn btn-sm btn-outline-primary">View All</Link>
                        </div>
                        <div className="card-body">
                            {recent_transactions.length > 0 ? (
                                recent_transactions.map((transaction, index) => (
                                    <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <strong>{transaction.merchant_name}</strong><br />
                                            <small className="text-muted">{new Date(transaction.transaction_date).toLocaleDateString()}</small>
                                        </div>
                                        <div className="text-end">
                                            <span className="fw-bold">${transaction.amount.toFixed(2)}</span><br />
                                            <span className={`status-${transaction.status}`}>{transaction.status}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted text-center">No transactions yet</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">
                                <i className="fas fa-plus-circle"></i> Recent Deposits
                            </h5>
                            <Link to="/deposits" className="btn btn-sm btn-outline-success">View All</Link>
                        </div>
                        <div className="card-body">
                            {recent_deposits.length > 0 ? (
                                recent_deposits.map((deposit, index) => (
                                    <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <strong>{deposit.description}</strong><br />
                                            <small className="text-muted">{new Date(deposit.deposit_date).toLocaleDateString()}</small>
                                        </div>
                                        <div className="text-end">
                                            <span className="fw-bold text-success">+${deposit.amount.toFixed(2)}</span><br />
                                            <span className="badge bg-success">{deposit.status}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted text-center">No deposits yet</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
