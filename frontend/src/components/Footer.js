import React from 'react';

const Footer = () => {
    return (
        <footer className="footer mt-auto">
            <div className="container">
                <div className="row">
                    <div className="col-md-6">
                        <p className="text-muted mb-0">
                            <i className="fas fa-heartbeat"></i> HSA Web Application
                        </p>
                    </div>
                    <div className="col-md-6 text-end">
                        <p className="text-muted mb-0">
                            <small>Virtual funds only - No real money involved</small>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
