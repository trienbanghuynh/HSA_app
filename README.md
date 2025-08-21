# HSA Web Application

A Health Savings Account (HSA) web application built with Python and Flask that demonstrates the core lifecycle of an HSA including account creation, funding, card issuance, and transaction processing.

## Features

- **Create Account**: User registration and HSA account creation
- **Deposit Funds**: Add virtual funds to your HSA
- **Issue Card**: Generate a virtual debit card linked to your HSA
- **Validate Transactions**: Process transactions with IRS-qualified medical expense validation

## Tech Stack

- **Backend**: Python, Flask
- **Database**: SQLite (for local development)
- **Frontend**: React, Bootstrap 5, Axios
- **Authentication**: Session-based with bcrypt password hashing

## Installation & Setup

1. **Clone and navigate to the project directory**:
   ```bash
   cd /Users/your_user_name/human-interests
   ```

2. **Create a virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Initialize the database**:
   ```bash
   python init_db.py
   ```

5. **Run the application**:
   ```bash
   python app.py
   ```

6. **Access the application**:
   Open your browser and go to `http://localhost:5001`

## React Frontend (Optional)

The project also includes a modern React frontend located in the `frontend/` directory.

### Setup React Frontend:

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the React development server**:
   ```bash
   npm start
   ```

4. **Access the React app**:
   Open your browser and go to `http://localhost:3000`

The React frontend will proxy API requests to the Flask backend running on port 5001.

## Usage

1. **Create an Account**: Register with your email and personal information
2. **Deposit Funds**: Add money to your HSA account (virtual funds only)
3. **Issue a Card**: Generate a virtual debit card for your HSA
4. **Make Transactions**: Use your card for qualified medical expenses

## IRS-Qualified Medical Expenses

The application validates transactions against a list of IRS-qualified medical expenses including:
- Doctor visits and consultations
- Prescription medications
- Medical equipment and supplies
- Dental and vision care
- Mental health services
- And many more...

## Project Structure

```
hsa-app/
├── app.py                 # Main Flask application
├── models.py             # Database models
├── init_db.py           # Database initialization
├── requirements.txt     # Python dependencies
├── templates/          # HTML templates (Flask frontend)
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/     # Page components
│   │   ├── utils/     # Utilities (AuthContext)
│   │   └── App.js     # Main React app
│   ├── public/
│   └── package.json   # Node.js dependencies
└── README.md          # This file
```

## Note

This application uses virtual funds only - no real money is involved in any transactions.
