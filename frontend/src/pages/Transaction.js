import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Alert from '../components/Alert';

const Transaction = () => {
    const [formData, setFormData] = useState({
        merchant_name: '',
        merchant_category: '',
        amount: '',
        description: ''
    });
    const [hsaAccount, setHsaAccount] = useState(null);
    const [activeCard, setActiveCard] = useState(null);
    const [alert, setAlert] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Mock data - in real app, fetch from API
        setHsaAccount({
            balance: 1500.00
        });
        setActiveCard({
            card_number: '5555-1234-5678-9012'
        });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert(null);

        try {
            const response = await axios.post('/transaction', formData, {
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.data.success) {
                setAlert({ type: 'success', message: response.data.message });
                setFormData({
                    merchant_name: '',
                    merchant_category: '',
                    amount: '',
                    description: ''
                });
            } else {
                setAlert({ type: 'error', message: response.data.message });
            }
        } catch (error) {
            setAlert({
                type: 'error',
                message: error.response?.data?.message || 'Error processing transaction'
            });
        } finally {
            setLoading(false);
        }
    };

    if (!hsaAccount) {
        return <div className="text-center py-5">Loading...</div>;
    }

    if (!activeCard) {
        return (
            <div className="row">
                <div className="col-lg-8 mx-auto">
                    <div className="card">
                        <div className="card-body text-center">
                            <i className="fas fa-credit-card fa-4x text-muted mb-3"></i>
                            <h4>No Active Card Found</h4>
                            <p className="text-muted">You need to issue an HSA card before making transactions.</p>
                            <Link to="/issue-card" className="btn btn-primary">
                                <i className="fas fa-credit-card"></i> Issue HSA Card
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="row">
            <div className="col-lg-8 mx-auto">
                <div className="card">
                    <div className="card-header">
                        <h4 className="mb-0">
                            <i className="fas fa-shopping-cart"></i> Make a Purchase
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

                        {/* Account Info */}
                        <div className="row mb-4">
                            <div className="col-md-6">
                                <div className="text-center p-3 bg-light rounded">
                                    <h5>Available Balance</h5>
                                    <h3 className="text-primary">${hsaAccount.balance.toFixed(2)}</h3>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="text-center p-3 bg-light rounded">
                                    <h5>Card Number</h5>
                                    <p className="mb-0">{activeCard.card_number}</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="merchant_name" className="form-label">Merchant Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="merchant_name"
                                    name="merchant_name"
                                    placeholder="e.g., CVS Pharmacy, Dr. Smith's Office"
                                    value={formData.merchant_name}
                                    onChange={handleChange}
                                    required
                                />
                                <div className="form-text">Enter the name of the medical provider or pharmacy</div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="merchant_category" className="form-label">Merchant Category</label>
                                <select
                                    className="form-control"
                                    id="merchant_category"
                                    name="merchant_category"
                                    value={formData.merchant_category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a category...</option>
                                    <option value="pharmacy">Pharmacy</option>
                                    <option value="hospital">Hospital/Medical Center</option>
                                    <option value="doctor">Doctor/Physician</option>
                                    <option value="dental">Dental Care</option>
                                    <option value="vision">Vision/Eye Care</option>
                                    <option value="medical_equipment">Medical Equipment/Supplies</option>
                                    <option value="mental_health">Mental Health Services</option>
                                    <option value="alternative_medicine">Alternative Medicine</option>
                                    <option value="other">Other Medical Expense</option>
                                    <option value="grocery">Grocery Store (For Testing - Will be Declined)</option>
                                    <option value="gas_station">Gas Station (For Testing - Will be Declined)</option>
                                </select>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="amount" className="form-label">Purchase Amount</label>
                                <div className="input-group">
                                    <span className="input-group-text">$</span>
                                    <input
                                        type="number"
                                        className="form-control"
                                        id="amount"
                                        name="amount"
                                        step="0.01"
                                        min="0.01"
                                        max={hsaAccount.balance}
                                        value={formData.amount}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="description" className="form-label">Description (Optional)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="description"
                                    name="description"
                                    placeholder="e.g., Prescription medication, Annual physical exam"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="alert alert-info">
                                <i className="fas fa-info-circle"></i>
                                <strong> Qualified Medical Expenses Include:</strong>
                                <ul className="mb-0 mt-2">
                                    <li>Doctor visits and consultations</li>
                                    <li>Prescription medications</li>
                                    <li>Medical equipment and supplies</li>
                                    <li>Dental and vision care</li>
                                    <li>Mental health services</li>
                                    <li>Hospital and clinic services</li>
                                </ul>
                            </div>

                            <div className="alert alert-warning">
                                <i className="fas fa-exclamation-triangle"></i>
                                <strong> Notice:</strong> Transactions for non-qualified expenses will be automatically declined.
                            </div>

                            <div className="d-grid">
                                <button type="submit" className="btn btn-success btn-lg" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Processing Transaction...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-credit-card"></i> Process Transaction
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Example Transactions for Testing */}
                <div className="card mt-4">
                    <div className="card-header">
                        <h5 className="mb-0">
                            <i className="fas fa-flask"></i> Test Transactions
                        </h5>
                    </div>
                    <div className="card-body">
                        <p>Try these example transactions to test the validation system:</p>

                        <div className="row">
                            <div className="col-md-6">
                                <h6 className="text-success">✅ Should be Approved:</h6>
                                <ul className="small">
                                    <li>CVS Pharmacy - $25.00</li>
                                    <li>Dr. Johnson's Office - $150.00</li>
                                    <li>Memorial Hospital - $500.00</li>
                                    <li>Vision Center - $200.00</li>
                                    <li>Dental Associates - $180.00</li>
                                </ul>
                            </div>

                            <div className="col-md-6">
                                <h6 className="text-danger">❌ Should be Declined:</h6>
                                <ul className="small">
                                    <li>Walmart - $50.00 (Grocery)</li>
                                    <li>Shell Gas Station - $35.00</li>
                                    <li>Best Buy - $200.00 (Electronics)</li>
                                    <li>McDonald's - $12.00 (Food)</li>
                                    <li>Target - $75.00 (General Retail)</li>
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

export default Transaction;
