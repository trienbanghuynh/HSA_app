import React from 'react';

const Alert = ({ type = 'info', message, onClose }) => {
    if (!message) return null;

    const getAlertClass = (type) => {
        switch (type) {
            case 'error':
                return 'alert-danger';
            case 'warning':
                return 'alert-warning';
            case 'success':
                return 'alert-success';
            default:
                return 'alert-info';
        }
    };

    return (
        <div className={`alert ${getAlertClass(type)} alert-dismissible fade show`} role="alert">
            {message}
            {onClose && (
                <button
                    type="button"
                    className="btn-close"
                    onClick={onClose}
                    aria-label="Close"
                ></button>
            )}
        </div>
    );
};

export default Alert;
