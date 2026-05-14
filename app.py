import os
from flask import Flask, request, jsonify, render_template, session, redirect, url_for
from models import db, Order

app = Flask(__name__)
# In production, change this secret key and use environment variables
app.config['SECRET_KEY'] = 'jamaastore-super-secret'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///jamaa.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.json
    
    required_fields = ['full_name', 'phone', 'wilaya', 'commune', 'color', 'size', 'delivery_type']
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400
        
    try:
        new_order = Order(
            full_name=data['full_name'],
            phone=data['phone'],
            wilaya=data['wilaya'],
            commune=data['commune'],
            color=data['color'],
            size=data['size'],
            bundle_requested=data.get('bundle_requested', False),
            status='Nouvelle Commande',
            delivery_type=data['delivery_type'],
            delivery_cost=data.get('delivery_cost', 0)
        )
        db.session.add(new_order)
        db.session.commit()
        return jsonify({"success": True, "message": "Order placed successfully", "order_id": new_order.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        password = request.form.get('password')
        if password == ADMIN_PASSWORD:
            session['admin_logged_in'] = True
            return redirect(url_for('admin_dashboard'))
        else:
            return render_template('login.html', error="Invalid password")
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.pop('admin_logged_in', None)
    return redirect(url_for('login'))

@app.route('/admin')
def admin_dashboard():
    if not session.get('admin_logged_in'):
        return redirect(url_for('login'))
    return render_template('admin.html')

@app.route('/api/admin/orders', methods=['GET'])
def get_orders():
    if not session.get('admin_logged_in'):
        return jsonify({"error": "Unauthorized"}), 401
    
    orders = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify([order.to_dict() for order in orders])

@app.route('/api/admin/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    if not session.get('admin_logged_in'):
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.json
    status = data.get('status')
    
    valid_statuses = [
        'Nouvelle Commande', 
        "Confirmé (En attente d'expédition)", 
        'Expédié', 
        'Livré/Encaissé', 
        'Retour'
    ]
    
    if status not in valid_statuses:
        return jsonify({"error": "Invalid status"}), 400
        
    order = Order.query.get_or_404(order_id)
    order.status = status
    db.session.commit()
    
    return jsonify({"success": True, "order": order.to_dict()})

@app.route('/api/admin/stats', methods=['GET'])
def get_stats():
    if not session.get('admin_logged_in'):
        return jsonify({"error": "Unauthorized"}), 401
        
    orders = Order.query.all()
    
    total_orders = len(orders)
    pending_confirmations = sum(1 for o in orders if o.status == 'Nouvelle Commande')
    
    # Calculate revenue: base price + delivery
    total_revenue = 0
    for o in orders:
        if o.status == 'Livré/Encaissé':
            base = 4200 if o.bundle_requested else 2200
            delivery = o.delivery_cost or 0
            total_revenue += (base + delivery)
            
    return jsonify({
        "total_orders": total_orders,
        "pending_confirmations": pending_confirmations,
        "total_revenue": total_revenue
    })

from models import ShippingRule

@app.route('/api/shipping', methods=['GET'])
def get_shipping_rules():
    rules = ShippingRule.query.all()
    # return a dict mapping wilaya_name to prices
    rule_dict = {}
    for r in rules:
        rule_dict[r.wilaya_name] = {
            "desk": r.desk_price,
            "domicile": r.domicile_price
        }
    return jsonify(rule_dict)

@app.route('/api/shipping/bulk', methods=['POST'])
def update_shipping_bulk():
    if not session.get('admin_logged_in'):
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.json
    wilayas = data.get('wilayas', [])
    desk_price = data.get('desk_price', 0)
    domicile_price = data.get('domicile_price', 0)
    
    for w_name in wilayas:
        rule = ShippingRule.query.filter_by(wilaya_name=w_name).first()
        if not rule:
            rule = ShippingRule(wilaya_name=w_name)
            db.session.add(rule)
        rule.desk_price = int(desk_price)
        rule.domicile_price = int(domicile_price)
        
    db.session.commit()
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
