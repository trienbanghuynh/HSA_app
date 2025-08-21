from flask import Flask, render_template, request, redirect, url_for, flash, jsonify, session
from models import db, User, HSAAccount, HSACard, Transaction, Deposit, is_qualified_medical_expense
import bcrypt
from datetime import datetime
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///hsa_app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

@app.route('/')
def index():
    """Home page"""
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('index.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    """User registration"""
    if request.method == 'POST':
        data = request.get_json() if request.is_json else request.form
        
        email = data.get('email')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        password = data.get('password')
        
        # Validate input
        if not all([email, first_name, last_name, password]):
            if request.is_json:
                return jsonify({'success': False, 'message': 'All fields are required'})
            flash('All fields are required', 'error')
            return render_template('register.html')
        
        # Check if user already exists
        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            if request.is_json:
                return jsonify({'success': False, 'message': 'Email already registered'})
            flash('Email already registered', 'error')
            return render_template('register.html')
        
        # Hash password
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Create user
        user = User(
            email=email,
            first_name=first_name,
            last_name=last_name,
            password_hash=password_hash
        )
        
        try:
            db.session.add(user)
            db.session.commit()
            
            # Create HSA account for the user
            hsa_account = HSAAccount(user_id=user.id)
            db.session.add(hsa_account)
            db.session.commit()
            
            # Log the user in
            session['user_id'] = user.id
            
            if request.is_json:
                return jsonify({'success': True, 'message': 'Account created successfully'})
            flash('Account created successfully!', 'success')
            return redirect(url_for('dashboard'))
            
        except Exception as e:
            db.session.rollback()
            if request.is_json:
                return jsonify({'success': False, 'message': 'Error creating account'})
            flash('Error creating account', 'error')
            return render_template('register.html')
    
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    """User login"""
    if request.method == 'POST':
        data = request.get_json() if request.is_json else request.form
        
        email = data.get('email')
        password = data.get('password')
        
        user = User.query.filter_by(email=email).first()
        
        if user and bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
            session['user_id'] = user.id
            if request.is_json:
                return jsonify({'success': True, 'message': 'Login successful'})
            return redirect(url_for('dashboard'))
        else:
            if request.is_json:
                return jsonify({'success': False, 'message': 'Invalid email or password'})
            flash('Invalid email or password', 'error')
    
    return render_template('login.html')

@app.route('/logout')
def logout():
    """User logout"""
    session.pop('user_id', None)
    flash('Logged out successfully', 'info')
    return redirect(url_for('index'))

@app.route('/dashboard')
def dashboard():
    """User dashboard"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    
    # Get recent transactions
    recent_transactions = Transaction.query.filter_by(hsa_account_id=hsa_account.id).order_by(Transaction.transaction_date.desc()).limit(5).all()
    
    # Get recent deposits
    recent_deposits = Deposit.query.filter_by(hsa_account_id=hsa_account.id).order_by(Deposit.deposit_date.desc()).limit(5).all()
    
    # Get active card
    active_card = HSACard.query.filter_by(hsa_account_id=hsa_account.id, is_active=True).first()
    
    return render_template('dashboard.html', 
                         user=user, 
                         hsa_account=hsa_account, 
                         recent_transactions=recent_transactions,
                         recent_deposits=recent_deposits,
                         active_card=active_card)

@app.route('/deposit', methods=['GET', 'POST'])
def deposit():
    """Deposit funds to HSA"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    
    if request.method == 'POST':
        data = request.get_json() if request.is_json else request.form
        
        try:
            amount = float(data.get('amount', 0))
            description = data.get('description', 'HSA Contribution')
            
            if amount <= 0:
                if request.is_json:
                    return jsonify({'success': False, 'message': 'Amount must be greater than 0'})
                flash('Amount must be greater than 0', 'error')
                return render_template('deposit.html', hsa_account=hsa_account)
            
            if not hsa_account.can_contribute(amount):
                remaining = hsa_account.annual_contribution_limit - hsa_account.current_year_contributions
                if request.is_json:
                    return jsonify({'success': False, 'message': f'Contribution exceeds annual limit. Remaining: ${remaining:.2f}'})
                flash(f'Contribution exceeds annual limit. Remaining: ${remaining:.2f}', 'error')
                return render_template('deposit.html', hsa_account=hsa_account)
            
            # Add funds to account
            hsa_account.add_funds(amount)
            
            # Create deposit record
            deposit_record = Deposit(
                hsa_account_id=hsa_account.id,
                amount=amount,
                description=description
            )
            
            db.session.add(deposit_record)
            db.session.commit()
            
            if request.is_json:
                return jsonify({'success': True, 'message': f'Successfully deposited ${amount:.2f}'})
            flash(f'Successfully deposited ${amount:.2f}', 'success')
            return redirect(url_for('dashboard'))
            
        except ValueError:
            if request.is_json:
                return jsonify({'success': False, 'message': 'Invalid amount'})
            flash('Invalid amount', 'error')
        except Exception as e:
            db.session.rollback()
            if request.is_json:
                return jsonify({'success': False, 'message': 'Error processing deposit'})
            flash('Error processing deposit', 'error')
    
    return render_template('deposit.html', hsa_account=hsa_account)

@app.route('/issue_card', methods=['GET', 'POST'])
def issue_card():
    """Issue a new HSA card"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    
    if request.method == 'POST':
        # Check if user already has an active card
        existing_card = HSACard.query.filter_by(hsa_account_id=hsa_account.id, is_active=True).first()
        
        if existing_card:
            if request.is_json:
                return jsonify({'success': False, 'message': 'You already have an active card'})
            flash('You already have an active card', 'warning')
            return redirect(url_for('dashboard'))
        
        try:
            # Create new card
            new_card = HSACard(hsa_account_id=hsa_account.id)
            db.session.add(new_card)
            db.session.commit()
            
            if request.is_json:
                return jsonify({
                    'success': True, 
                    'message': 'Card issued successfully',
                    'card': {
                        'number': new_card.card_number,
                        'cvv': new_card.cvv,
                        'expiry': f"{new_card.expiry_month:02d}/{new_card.expiry_year}"
                    }
                })
            flash('Card issued successfully!', 'success')
            return redirect(url_for('dashboard'))
            
        except Exception as e:
            db.session.rollback()
            if request.is_json:
                return jsonify({'success': False, 'message': 'Error issuing card'})
            flash('Error issuing card', 'error')
    
    # Check if user already has an active card
    existing_card = HSACard.query.filter_by(hsa_account_id=hsa_account.id, is_active=True).first()
    
    return render_template('issue_card.html', hsa_account=hsa_account, existing_card=existing_card)

@app.route('/transaction', methods=['GET', 'POST'])
def transaction():
    """Process a transaction"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    active_card = HSACard.query.filter_by(hsa_account_id=hsa_account.id, is_active=True).first()
    
    if request.method == 'POST':
        data = request.get_json() if request.is_json else request.form
        
        if not active_card:
            if request.is_json:
                return jsonify({'success': False, 'message': 'No active card found. Please issue a card first.'})
            flash('No active card found. Please issue a card first.', 'error')
            return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
        
        try:
            amount = float(data.get('amount', 0))
            merchant_name = data.get('merchant_name', '').strip()
            merchant_category = data.get('merchant_category', '').strip()
            description = data.get('description', '').strip()
            
            if amount <= 0:
                if request.is_json:
                    return jsonify({'success': False, 'message': 'Amount must be greater than 0'})
                flash('Amount must be greater than 0', 'error')
                return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
            
            if not merchant_name:
                if request.is_json:
                    return jsonify({'success': False, 'message': 'Merchant name is required'})
                flash('Merchant name is required', 'error')
                return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
            
            # Check if card is expired
            if active_card.is_expired():
                if request.is_json:
                    return jsonify({'success': False, 'message': 'Card is expired'})
                flash('Card is expired', 'error')
                return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
            
            # Validate if it's a qualified medical expense
            is_qualified = is_qualified_medical_expense(merchant_name, merchant_category)
            
            # Create transaction record
            transaction_record = Transaction(
                hsa_account_id=hsa_account.id,
                hsa_card_id=active_card.id,
                merchant_name=merchant_name,
                merchant_category=merchant_category,
                amount=amount,
                description=description
            )
            
            if not is_qualified:
                transaction_record.status = 'declined'
                transaction_record.decline_reason = 'Not an IRS-qualified medical expense'
                db.session.add(transaction_record)
                db.session.commit()
                
                if request.is_json:
                    return jsonify({
                        'success': False, 
                        'message': 'Transaction declined: Not an IRS-qualified medical expense',
                        'transaction_id': transaction_record.id
                    })
                flash('Transaction declined: Not an IRS-qualified medical expense', 'error')
                return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
            
            # Check if sufficient funds
            if hsa_account.balance < amount:
                transaction_record.status = 'declined'
                transaction_record.decline_reason = 'Insufficient funds'
                db.session.add(transaction_record)
                db.session.commit()
                
                if request.is_json:
                    return jsonify({
                        'success': False, 
                        'message': 'Transaction declined: Insufficient funds',
                        'transaction_id': transaction_record.id
                    })
                flash('Transaction declined: Insufficient funds', 'error')
                return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)
            
            # Approve transaction
            hsa_account.deduct_funds(amount)
            transaction_record.status = 'approved'
            
            db.session.add(transaction_record)
            db.session.commit()
            
            if request.is_json:
                return jsonify({
                    'success': True, 
                    'message': f'Transaction approved: ${amount:.2f} at {merchant_name}',
                    'transaction_id': transaction_record.id,
                    'remaining_balance': hsa_account.balance
                })
            flash(f'Transaction approved: ${amount:.2f} at {merchant_name}', 'success')
            return redirect(url_for('dashboard'))
            
        except ValueError:
            if request.is_json:
                return jsonify({'success': False, 'message': 'Invalid amount'})
            flash('Invalid amount', 'error')
        except Exception as e:
            db.session.rollback()
            if request.is_json:
                return jsonify({'success': False, 'message': 'Error processing transaction'})
            flash('Error processing transaction', 'error')
    
    return render_template('transaction.html', hsa_account=hsa_account, active_card=active_card)

@app.route('/transactions')
def transactions():
    """View all transactions"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    
    all_transactions = Transaction.query.filter_by(hsa_account_id=hsa_account.id).order_by(Transaction.transaction_date.desc()).all()
    
    return render_template('transactions.html', transactions=all_transactions, hsa_account=hsa_account)

@app.route('/deposits')
def deposits():
    """View all deposits"""
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    user = User.query.get(session['user_id'])
    hsa_account = HSAAccount.query.filter_by(user_id=user.id).first()
    
    all_deposits = Deposit.query.filter_by(hsa_account_id=hsa_account.id).order_by(Deposit.deposit_date.desc()).all()
    
    return render_template('deposits.html', deposits=all_deposits, hsa_account=hsa_account)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5001)
