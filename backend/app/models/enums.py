from enum import Enum


class UserRole(str, Enum):
    CONSUMER = "consumer"
    SHOPKEEPER = "shopkeeper"
    ADMIN = "admin"


class OrderStatus(str, Enum):
    PLACED = "placed"
    ACCEPTED = "accepted"
    PREPARING = "preparing"
    READY = "ready"
    DELIVERED = "delivered"
    REJECTED = "rejected"
