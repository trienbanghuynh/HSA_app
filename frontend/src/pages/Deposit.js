import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Alert from "../components/Alert";

const Deposit = () => {
  const [formData, setFormData] = useState({
    amount: "",
    description: "HSA Contribution",
    deposit_method: "bank_transfer",
  });
  const [hsaAccount, setHsaAccount] = useState(null);
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Mock HSA account data - in real app, fetch from API
    setHsaAccount({
      balance: 1500.0,
      current_year_contributions: 1500.0,
      annual_contribution_limit: 5000.0,
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    try {
      const response = await axios.post("/deposit", formData, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.data.success) {
        setAlert({ type: "success", message: response.data.message });
        setFormData({ ...formData, amount: "" });
        // Refresh HSA account data
      } else {
        setAlert({ type: "error", message: response.data.message });
      }
    } catch (error) {
      setAlert({
        type: "error",
        message: error.response?.data?.message || "Error processing deposit",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!hsaAccount) {
    return <div className="text-center py-5">Loading...</div>;
  }

  const remainingLimit =
    hsaAccount.annual_contribution_limit -
    hsaAccount.current_year_contributions;

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        <div className="card">
          <div className="card-header">
            <h4 className="mb-0">
              <i className="fas fa-plus-circle"></i> Deposit Funds to Your HSA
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

            {/* Account Information */}
            <div className="row mb-4">
              <div className="col-md-4">
                <div className="text-center p-3 bg-light rounded">
                  <h5>Current Balance</h5>
                  <h3 className="text-primary">
                    ${hsaAccount.balance.toFixed(2)}
                  </h3>
                </div>
              </div>
              <div className="col-md-4">
                <div className="text-center p-3 bg-light rounded">
                  <h5>2025 Contributions</h5>
                  <h3 className="text-success">
                    ${hsaAccount.current_year_contributions.toFixed(2)}
                  </h3>
                </div>
              </div>
              <div className="col-md-4">
                <div className="text-center p-3 bg-light rounded">
                  <h5>Remaining Limit</h5>
                  <h3 className="text-warning">${remainingLimit.toFixed(2)}</h3>
                </div>
              </div>
            </div>

            {/* Deposit Form */}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="amount" className="form-label">
                  Deposit Amount
                </label>
                <div className="input-group">
                  <span className="input-group-text">$</span>
                  <input
                    type="number"
                    className="form-control"
                    id="amount"
                    name="amount"
                    step="0.01"
                    min="0.01"
                    max={remainingLimit}
                    value={formData.amount}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-text">
                  Maximum contribution: ${remainingLimit.toFixed(2)}
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="description"
                  name="description"
                  placeholder="e.g., Monthly HSA contribution"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="deposit_method" className="form-label">
                  Deposit Method
                </label>
                <select
                  className="form-control"
                  id="deposit_method"
                  name="deposit_method"
                  value={formData.deposit_method}
                  onChange={handleChange}
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="payroll_deduction">Payroll Deduction</option>
                  <option value="check">Check</option>
                  <option value="wire_transfer">Wire Transfer</option>
                </select>
              </div>

              <div className="alert alert-info">
                <i className="fas fa-info-circle"></i>
                <strong> HSA Contribution Rules:</strong>
                <ul className="mb-0 mt-2">
                  <li>2025 individual contribution limit: $5,000</li>
                  <li>Contributions are tax-deductible</li>
                  <li>Funds roll over year to year</li>
                  <li>Can only be used for qualified medical expenses</li>
                </ul>
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-success btn-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      ></span>
                      Processing Deposit...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-plus-circle"></i> Deposit Funds
                    </>
                  )}
                </button>
              </div>
            </form>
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

export default Deposit;
