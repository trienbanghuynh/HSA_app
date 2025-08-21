import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Deposit from './pages/Deposit';
import IssueCard from './pages/IssueCard';
import Transaction from './pages/Transaction';
import Transactions from './pages/Transactions';
import Deposits from './pages/Deposits';
import { AuthProvider, useAuth } from './utils/AuthContext';

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="App d-flex flex-column min-vh-100">
                    <Navbar />
                    <main className="container my-4 flex-grow-1">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/deposit"
                                element={
                                    <ProtectedRoute>
                                        <Deposit />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/issue-card"
                                element={
                                    <ProtectedRoute>
                                        <IssueCard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/transaction"
                                element={
                                    <ProtectedRoute>
                                        <Transaction />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/transactions"
                                element={
                                    <ProtectedRoute>
                                        <Transactions />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/deposits"
                                element={
                                    <ProtectedRoute>
                                        <Deposits />
                                    </ProtectedRoute>
                                }
                            />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
