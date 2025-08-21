from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import uuid
import random
import string

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship to HSA account
    hsa_account = db.relationship('HSAAccount', backref='user', uselist=False)
    
    def __repr__(self):
        return f'<User {self.email}>'

class HSAAccount(db.Model):
    __tablename__ = 'hsa_account'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    account_number = db.Column(db.String(20), unique=True, nullable=False)
    balance = db.Column(db.Float, default=0.0)
    annual_contribution_limit = db.Column(db.Float, default=5000.0)  # 2025 individual limit
    current_year_contributions = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    cards = db.relationship('HSACard', backref='hsa_account', lazy=True)
    transactions = db.relationship('Transaction', backref='hsa_account', lazy=True)
    deposits = db.relationship('Deposit', backref='hsa_account', lazy=True)
    
    def __init__(self, user_id):
        self.user_id = user_id
        self.account_number = self.generate_account_number()
    
    def generate_account_number(self):
        """Generate a unique HSA account number"""
        return 'HSA' + ''.join(random.choices(string.digits, k=12))
    
    def can_contribute(self, amount):
        """Check if user can contribute the given amount"""
        return (self.current_year_contributions + amount) <= self.annual_contribution_limit
    
    def add_funds(self, amount):
        """Add funds to the HSA account"""
        if self.can_contribute(amount):
            self.balance += amount
            self.current_year_contributions += amount
            return True
        return False
    
    def deduct_funds(self, amount):
        """Deduct funds from the HSA account"""
        if self.balance >= amount:
            self.balance -= amount
            return True
        return False
    
    def __repr__(self):
        return f'<HSAAccount {self.account_number}>'

class HSACard(db.Model):
    __tablename__ = 'hsa_card'
    
    id = db.Column(db.Integer, primary_key=True)
    hsa_account_id = db.Column(db.Integer, db.ForeignKey('hsa_account.id'), nullable=False)
    card_number = db.Column(db.String(19), unique=True, nullable=False)  # Format: XXXX-XXXX-XXXX-XXXX
    cvv = db.Column(db.String(3), nullable=False)
    expiry_month = db.Column(db.Integer, nullable=False)
    expiry_year = db.Column(db.Integer, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    transactions = db.relationship('Transaction', backref='hsa_card', lazy=True)
    
    def __init__(self, hsa_account_id):
        self.hsa_account_id = hsa_account_id
        self.card_number = self.generate_card_number()
        self.cvv = self.generate_cvv()
        self.expiry_month = 12
        self.expiry_year = datetime.now().year + 3
    
    def generate_card_number(self):
        """Generate a virtual card number"""
        # HSA cards typically start with specific BINs, using 5555 for virtual cards
        first_four = "5555"
        remaining_digits = ''.join(random.choices(string.digits, k=12))
        card_num = first_four + remaining_digits
        # Format with dashes
        return f"{card_num[:4]}-{card_num[4:8]}-{card_num[8:12]}-{card_num[12:16]}"
    
    def generate_cvv(self):
        """Generate a 3-digit CVV"""
        return ''.join(random.choices(string.digits, k=3))
    
    def is_expired(self):
        """Check if the card is expired"""
        current_date = datetime.now()
        if current_date.year > self.expiry_year:
            return True
        elif current_date.year == self.expiry_year and current_date.month > self.expiry_month:
            return True
        return False
    
    def __repr__(self):
        return f'<HSACard {self.card_number}>'

class Transaction(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    hsa_account_id = db.Column(db.Integer, db.ForeignKey('hsa_account.id'), nullable=False)
    hsa_card_id = db.Column(db.Integer, db.ForeignKey('hsa_card.id'), nullable=False)
    merchant_name = db.Column(db.String(100), nullable=False)
    merchant_category = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.String(200))
    status = db.Column(db.String(20), default='pending')  # pending, approved, declined
    decline_reason = db.Column(db.String(200))
    transaction_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Transaction {self.merchant_name}: ${self.amount}>'

class Deposit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    hsa_account_id = db.Column(db.Integer, db.ForeignKey('hsa_account.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    deposit_method = db.Column(db.String(50), default='bank_transfer')
    description = db.Column(db.String(200))
    status = db.Column(db.String(20), default='completed')
    deposit_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Deposit ${self.amount}>'

# IRS-qualified medical expense categories
QUALIFIED_MEDICAL_CATEGORIES = {
    'pharmacy': ['CVS Pharmacy', 'Walgreens', 'Rite Aid', 'Pharmacy'],
    'hospital': ['Hospital', 'Medical Center', 'Clinic', 'Urgent Care'],
    'doctor': ['Dr.', 'Doctor', 'Physician', 'Medical Group', 'Healthcare'],
    'dental': ['Dental', 'Dentist', 'Orthodontist'],
    'vision': ['Vision', 'Optometry', 'Eye Care', 'Eyewear'],
    'medical_equipment': ['Medical Supply', 'Medical Equipment', 'Prosthetics'],
    'mental_health': ['Psychology', 'Psychiatry', 'Counseling', 'Therapy'],
    'alternative_medicine': ['Chiropractic', 'Acupuncture', 'Physical Therapy']
}

def is_qualified_medical_expense(merchant_name, merchant_category):
    """
    Determine if a transaction qualifies as an IRS-approved medical expense
    """
    merchant_name_lower = merchant_name.lower()
    merchant_category_lower = merchant_category.lower()
    
    # Check against qualified categories
    for category, keywords in QUALIFIED_MEDICAL_CATEGORIES.items():
        for keyword in keywords:
            if keyword.lower() in merchant_name_lower or keyword.lower() in merchant_category_lower:
                return True
    
    # Additional specific checks
    medical_keywords = [
        'medical', 'health', 'prescription', 'rx', 'medicine', 'surgical',
        'laboratory', 'lab test', 'x-ray', 'mri', 'ct scan', 'ultrasound',
        'ambulance', 'nursing', 'physical exam', 'consultation'
    ]
    
    for keyword in medical_keywords:
        if keyword in merchant_name_lower or keyword in merchant_category_lower:
            return True
    
    return False
