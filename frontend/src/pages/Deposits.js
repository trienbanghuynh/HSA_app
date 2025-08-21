import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Deposits = () => {
    const [deposits, setDeposits] = useState([]);
    const [hsaAccount, setHsaAccount] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDeposits();
    }, []);

    const fetchDeposits = async () => {
        try {
            // Mock data - in real app, fetch from API
            setDeposits([
                {
                    id: 1,
                    deposit_date: new Date('2025-12-01'),
                    description: 'Monthly HSA Contribution',
                    deposit_method: 'bank_transfer',
                    amount: 500.00,
                    status: 'completed'
                },
                {
                    id: 2,
                    deposit_date: new Date('2025-11-01'),
                    description: 'HSA Contribution',
                    deposit_method: 'payroll_deduction',
                    amount: 1000.00,
                    status: 'completed'
                }
            ]);
            setHsaAccount({
                balance: 1500.00,
                current_year_contributions: 1500.00,
                annual_contribution_limit: 5000.00
            });
        } catch (error) {
            console.error('Error fetching deposits:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return <span className="badge bg-success"><i className="fas fa-check"></i> Completed</span>;
            case 'pending':
                return <span className="badge bg-warning"><i className="fas fa-clock"></i> Pending</span>;
            default:
                return <span className="badge bg-danger"><i className="fas fa-times"></i> Failed</span>;
        }
    };

    const totalDeposits = deposits.reduce((sum, deposit) => sum + deposit.amount, 0);
    const contributionPercentage = (hsaAccount?.current_year_contributions / hsaAccount?.annual_contribution_limit * 100) || 0;

    if (loading) {
        return <div className="text-center py-5">Loading...</div>;
    }

    return (
        <div className="row">
            <div className="col-12">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>
                        <i className="fas fa-plus-circle"></i> Deposit History
                    </h2>
                    <Link to="/deposit" className="btn btn-success">
                        <i className="fas fa-plus"></i> New Deposit
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="row mb-4">
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Total Deposits</h5>
                                <h3 className="text-primary">{deposits.length}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">2023 Contributions</h5>
                                <h3 className="text-success">${hsaAccount?.current_year_contributions.toFixed(2)}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Remaining Limit</h5>
                                <h3 className="text-warning">
                                    ${(hsaAccount?.annual_contribution_limit - hsaAccount?.current_year_contributions).toFixed(2)}
                                </h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Current Balance</h5>
                                <h3 className="text-info">${hsaAccount?.balance.toFixed(2)}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contribution Progress */}
                <div className="card mb-4">
                    <div className="card-header">
                        <h5 className="mb-0">
                            <i className="fas fa-chart-line"></i> 2023 Contribution Progress
                        </h5>
                    </div>
                    <div className="card-body">
                        <div className="row align-items-center">
                            <div className="col-md-8">
                                <div className="progress" style={{ height: '30px' }}>
                                    <div
                                        className="progress-bar bg-success"
                                        role="progressbar"
                                        style={{ width: `${contributionPercentage.toFixed(1)}%` }}
                                    >
                                        {contributionPercentage.toFixed(1)}%
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 text-end">
                                <strong>${hsaAccount?.current_year_contributions.toFixed(2)}</strong> of
                                <strong> ${hsaAccount?.annual_contribution_limit.toFixed(2)}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Deposits Table */}
                <div className="card">
                    <div className="card-header">
                        <h5 className="mb-0">
                            <i className="fas fa-history"></i> All Deposits
                        </h5>
                    </div>
                    <div className="card-body">
                        {deposits.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Description</th>
                                            <th>Deposit Method</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deposits.map((deposit) => (
                                            <tr key={deposit.id}>
                                                <td>
                                                    {deposit.deposit_date.toLocaleDateString()}<br />
                                                    <small className="text-muted">
                                                        {deposit.deposit_date.toLocaleTimeString()}
                                                    </small>
                                                </td>
                                                <td>
                                                    <strong>{deposit.description}</strong>
                                                </td>
                                                <td>
                                                    <span className="badge bg-info">
                                                        {deposit.deposit_method.replace('_', ' ').toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="text-end">
                                                    <strong className="text-success">+${deposit.amount.toFixed(2)}</strong>
                                                </td>
                                                <td>{getStatusBadge(deposit.status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr className="table-dark">
                                            <td colSpan="3"><strong>Total Deposits:</strong></td>
                                            <td className="text-end">
                                                <strong className="text-success">
                                                    +${totalDeposits.toFixed(2)}
                                                </strong>
                                            </td>
                                            <td></td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-5">
                                <i className="fas fa-plus-circle fa-4x text-muted mb-3"></i>
                                <h4>No Deposits Yet</h4>
                                <p className="text-muted">You haven't made any deposits to your HSA account.</p>
                                <Link to="/deposit" className="btn btn-success">
                                    <i className="fas fa-plus"></i> Make Your First Deposit
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* HSA Rules */}
                <div className="card mt-4">
                    <div className="card-header">
                        <h5 className="mb-0">
                            <i className="fas fa-info-circle"></i> HSA Contribution Rules
                        </h5>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            <div className="col-md-6">
                                <h6>2025 Contribution Limits</h6>
                                <ul>
                                    <li>Individual coverage: $5,000</li>
                                    <li>Family coverage: $8,300</li>
                                    <li>Catch-up contribution (55+): Additional $1,000</li>
                                </ul>
                            </div>
                            <div className="col-md-6">
                                <h6>Key Benefits</h6>
                                <ul>
                                    <li>Tax-deductible contributions</li>
                                    <li>Tax-free growth</li>
                                    <li>Tax-free withdrawals for qualified expenses</li>
                                    <li>Funds roll over year to year</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center mt-3">
                    <Link to="/dashboard" className="btn btn-outline-secondary">
                        <i className="fas fa-arrow-left"></i> Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Deposits;
