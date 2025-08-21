import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Alert from '../components/Alert';

const IssueCard = () => {
    const [hsaAccount, setHsaAccount] = useState(null);
    const [existingCard, setExistingCard] = useState(null);
    const [alert, setAlert] = useState(null);
    const [loading, setLoading] = useState(false);
    const [agreed, setAgreed] = useState(false);

    useEffect(() => {
        // Mock data - in real app, fetch from API
        setHsaAccount({
            account_number: 'HSA123456789012',
            balance: 1500.00,
            user: { first_name: 'John', last_name: 'Doe' },
            created_at: new Date('2025-01-01')
        });

        // Check if card already exists
        setExistingCard({
            card_number: '5555-1234-5678-9012',
            cvv: '123',
            expiry_month: 12,
            expiry_year: 2026,
            created_at: new Date(),
            is_expired: () => false
        });
    }, []);

    const handleIssueCard = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert(null);

        try {
            const response = await axios.post('/issue_card', {}, {
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.data.success) {
                setAlert({ type: 'success', message: 'Card issued successfully!' });
                // Update existing card with new card data
                setExistingCard(response.data.card);
            } else {
                setAlert({ type: 'error', message: response.data.message });
            }
        } catch (error) {
            setAlert({
                type: 'error',
                message: error.response?.data?.message || 'Error issuing card'
            });
        } finally {
            setLoading(false);
        }
    };

    if (!hsaAccount) {
        return <div className="text-center py-5">Loading...</div>;
    }

    return (
        <div className="row">
            <div className="col-lg-8 mx-auto">
                {alert && (
                    <Alert
                        type={alert.type}
                        message={alert.message}
                        onClose={() => setAlert(null)}
                    />
                )}

                {existingCard ? (
                    /* Existing Card Display */
                    <div className="card">
                        <div className="card-header">
                            <h4 className="mb-0">
                                <i className="fas fa-credit-card"></i> Your HSA Card
                            </h4>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-lg-6">
                                    <div className="hsa-card mb-3">
                                        <div className="row">
                                            <div className="col-12">
                                                <h6 className="mb-3">HSA DEBIT CARD</h6>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-12">
                                                <div className="card-number mb-3">{existingCard.card_number}</div>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-6">
                                                <small>VALID THRU</small><br />
                                                <strong>{String(existingCard.expiry_month).padStart(2, '0')}/{existingCard.expiry_year}</strong>
                                            </div>
                                            <div className="col-6 text-end">
                                                <small>CVV</small><br />
                                                <strong>{existingCard.cvv}</strong>
                                            </div>
                                        </div>
                                        <div className="row mt-3">
                                            <div className="col-12">
                                                <strong>{hsaAccount.user.first_name.toUpperCase()} {hsaAccount.user.last_name.toUpperCase()}</strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-lg-6">
                                    <h5>Card Details</h5>
                                    <table className="table">
                                        <tbody>
                                            <tr>
                                                <td><strong>Status:</strong></td>
                                                <td>
                                                    {existingCard.is_expired() ? (
                                                        <span className="badge bg-danger">Expired</span>
                                                    ) : (
                                                        <span className="badge bg-success">Active</span>
                                                    )}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td><strong>Issued:</strong></td>
                                                <td>{existingCard.created_at.toLocaleDateString()}</td>
                                            </tr>
                                            <tr>
                                                <td><strong>Linked Account:</strong></td>
                                                <td>{hsaAccount.account_number}</td>
                                            </tr>
                                            <tr>
                                                <td><strong>Available Balance:</strong></td>
                                                <td>${hsaAccount.balance.toFixed(2)}</td>
                                            </tr>
                                        </tbody>
                                    </table>

                                    <div className="alert alert-info">
                                        <i className="fas fa-shield-alt"></i>
                                        <strong> Security Note:</strong> This card can only be used for IRS-qualified medical expenses.
                                    </div>

                                    <Link to="/transaction" className="btn btn-primary">
                                        <i className="fas fa-shopping-cart"></i> Make a Purchase
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Issue New Card */
                    <div className="card">
                        <div className="card-header">
                            <h4 className="mb-0">
                                <i className="fas fa-credit-card"></i> Issue Your HSA Debit Card
                            </h4>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-lg-6">
                                    <h5>Account Information</h5>
                                    <table className="table">
                                        <tbody>
                                            <tr>
                                                <td><strong>Account Number:</strong></td>
                                                <td>{hsaAccount.account_number}</td>
                                            </tr>
                                            <tr>
                                                <td><strong>Account Holder:</strong></td>
                                                <td>{hsaAccount.user.first_name} {hsaAccount.user.last_name}</td>
                                            </tr>
                                            <tr>
                                                <td><strong>Current Balance:</strong></td>
                                                <td>${hsaAccount.balance.toFixed(2)}</td>
                                            </tr>
                                            <tr>
                                                <td><strong>Account Opened:</strong></td>
                                                <td>{hsaAccount.created_at.toLocaleDateString()}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <div className="col-lg-6">
                                    <h5>Card Features</h5>
                                    <ul className="list-unstyled">
                                        <li><i className="fas fa-check text-success"></i> Virtual debit card</li>
                                        <li><i className="fas fa-check text-success"></i> Linked to your HSA balance</li>
                                        <li><i className="fas fa-check text-success"></i> Automatic expense validation</li>
                                        <li><i className="fas fa-check text-success"></i> Real-time transaction processing</li>
                                        <li><i className="fas fa-check text-success"></i> 3-year expiration</li>
                                    </ul>
                                </div>
                            </div>

                            <hr />

                            <div className="alert alert-warning">
                                <i className="fas fa-exclamation-triangle"></i>
                                <strong> Important:</strong> Your HSA card can only be used for IRS-qualified medical expenses.
                                Non-qualified purchases will be automatically declined.
                            </div>

                            <form onSubmit={handleIssueCard}>
                                <div className="mb-3">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="terms"
                                            checked={agreed}
                                            onChange={(e) => setAgreed(e.target.checked)}
                                            required
                                        />
                                        <label className="form-check-label" htmlFor="terms">
                                            I understand that this card is for qualified medical expenses only
                                        </label>
                                    </div>
                                </div>

                                <div className="d-grid">
                                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !agreed}>
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Issuing Card...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-credit-card"></i> Issue My HSA Card
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="text-center mt-3">
                    <Link to="/dashboard" className="btn btn-outline-secondary">
                        <i className="fas fa-arrow-left"></i> Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default IssueCard;
