import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [hsaAccount, setHsaAccount] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            // Mock data - in real app, fetch from API
            setTransactions([
                {
                    id: 1,
                    transaction_date: new Date('2023-12-01'),
                    merchant_name: 'CVS Pharmacy',
                    merchant_category: 'pharmacy',
                    description: 'Prescription medication',
                    amount: 25.99,
                    status: 'approved'
                },
                {
                    id: 2,
                    transaction_date: new Date('2023-12-02'),
                    merchant_name: 'Walmart',
                    merchant_category: 'grocery',
                    description: 'Grocery shopping',
                    amount: 50.00,
                    status: 'declined',
                    decline_reason: 'Not an IRS-qualified medical expense'
                }
            ]);
            setHsaAccount({ balance: 1500.00 });
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'approved':
                return <span className="badge bg-success"><i className="fas fa-check"></i> Approved</span>;
            case 'declined':
                return <span className="badge bg-danger"><i className="fas fa-times"></i> Declined</span>;
            default:
                return <span className="badge bg-warning"><i className="fas fa-clock"></i> Pending</span>;
        }
    };

    const approvedCount = transactions.filter(t => t.status === 'approved').length;
    const declinedCount = transactions.filter(t => t.status === 'declined').length;

    if (loading) {
        return <div className="text-center py-5">Loading...</div>;
    }

    return (
        <div className="row">
            <div className="col-12">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2>
                        <i className="fas fa-list"></i> Transaction History
                    </h2>
                    <Link to="/transaction" className="btn btn-primary">
                        <i className="fas fa-plus"></i> New Transaction
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="row mb-4">
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Total Transactions</h5>
                                <h3 className="text-primary">{transactions.length}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Approved</h5>
                                <h3 className="text-success">{approvedCount}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <h5 className="card-title">Declined</h5>
                                <h3 className="text-danger">{declinedCount}</h3>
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

                {/* Transactions Table */}
                <div className="card">
                    <div className="card-header">
                        <h5 className="mb-0">
                            <i className="fas fa-credit-card"></i> All Transactions
                        </h5>
                    </div>
                    <div className="card-body">
                        {transactions.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Merchant</th>
                                            <th>Category</th>
                                            <th>Description</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map((transaction) => (
                                            <tr key={transaction.id}>
                                                <td>
                                                    {transaction.transaction_date.toLocaleDateString()}<br />
                                                    <small className="text-muted">
                                                        {transaction.transaction_date.toLocaleTimeString()}
                                                    </small>
                                                </td>
                                                <td>
                                                    <strong>{transaction.merchant_name}</strong>
                                                </td>
                                                <td>
                                                    <span className="badge bg-secondary">
                                                        {transaction.merchant_category.replace('_', ' ').toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>{transaction.description || '-'}</td>
                                                <td className="text-end">
                                                    <strong>${transaction.amount.toFixed(2)}</strong>
                                                </td>
                                                <td>{getStatusBadge(transaction.status)}</td>
                                                <td>
                                                    {transaction.status === 'declined' && transaction.decline_reason ? (
                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title={transaction.decline_reason}
                                                        >
                                                            <i className="fas fa-info-circle"></i>
                                                        </button>
                                                    ) : (
                                                        <button
                                                            className="btn btn-sm btn-outline-success"
                                                            title="Qualified medical expense"
                                                        >
                                                            <i className="fas fa-check-circle"></i>
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-5">
                                <i className="fas fa-credit-card fa-4x text-muted mb-3"></i>
                                <h4>No Transactions Yet</h4>
                                <p className="text-muted">You haven't made any transactions with your HSA card.</p>
                                <Link to="/transaction" className="btn btn-primary">
                                    <i className="fas fa-plus"></i> Make Your First Transaction
                                </Link>
                            </div>
                        )}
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

export default Transactions;
