from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Order(db.Model):
    __tablename__ = 'orders'
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    full_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    wilaya = db.Column(db.String(100), nullable=False)
    commune = db.Column(db.String(100), nullable=False)
    color = db.Column(db.String(50), nullable=False)
    size = db.Column(db.String(20), nullable=False)
    bundle_requested = db.Column(db.Boolean, default=False)
    status = db.Column(db.String(50), default='Nouvelle Commande')
    
    # New Delivery Fields
    delivery_type = db.Column(db.String(50), nullable=True) # desk vs domicile
    delivery_cost = db.Column(db.Integer, nullable=True, default=0)
    
    def to_dict(self):
        return {
            'id': self.id,
            'created_at': self.created_at.strftime("%Y-%m-%d %H:%M:%S"),
            'full_name': self.full_name,
            'phone': self.phone,
            'wilaya': self.wilaya,
            'commune': self.commune,
            'color': self.color,
            'size': self.size,
            'bundle_requested': self.bundle_requested,
            'status': self.status,
            'delivery_type': self.delivery_type,
            'delivery_cost': self.delivery_cost
        }

class ShippingRule(db.Model):
    __tablename__ = 'shipping_rules'
    id = db.Column(db.Integer, primary_key=True)
    wilaya_name = db.Column(db.String(100), unique=True, nullable=False)
    desk_price = db.Column(db.Integer, default=400)
    domicile_price = db.Column(db.Integer, default=600)
    
    def to_dict(self):
        return {
            'wilaya_name': self.wilaya_name,
            'desk_price': self.desk_price,
            'domicile_price': self.domicile_price
        }
