import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { fetchOrderByIdAPI } from '../services/api';
import { formatPrice, formatDate } from '../utils/formatters';
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  Truck,
  Home,
  RotateCcw,
  MapPin,
  CreditCard,
  XCircle,
} from 'lucide-react';

const TIMELINE_STEPS = [
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Packed', label: 'Packed', icon: Package },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: Home },
];

function getStepIndex(status) {
  const s = (status || 'Confirmed').toLowerCase();
  if (s === 'delivered') return 3;
  if (s === 'shipped' || s === 'in transit' || s === 'out for delivery') return 2;
  if (s === 'packed' || s === 'processing') return 1;
  return 0;
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, isAuthenticated, isAdmin, isGuest } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useNotification();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const ordersRef = React.useRef(orders);
  ordersRef.current = orders;

  useEffect(() => {
    if ((isGuest || !isAuthenticated) && !isAdmin) {
      showToast('Please sign in to view order details.', 'info');
      navigate('/login', { state: { from: `/orders/${id}` } });
    }
  }, [isGuest, isAuthenticated, isAdmin, navigate, id, showToast]);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchOrderByIdAPI(id);
        if (active && res?.success && res?.data) {
          const ord = res.data;
          setOrder({ ...ord, id: ord.orderId || ord.id || ord._id });
          setLoading(false);
          return;
        }
      } catch (err) {
        if (err?.response?.status === 403) {
          if (active) {
            setError('You are not authorized to view this order.');
            setLoading(false);
          }
          return;
        }
      }

      // Local fallback lookup
      const localMatch = ordersRef.current.find(
        (o) => String(o.orderId || o.id) === String(id)
      );
      if (active) {
        if (localMatch) {
          setOrder(localMatch);
        } else {
          setError('Order not found.');
        }
        setLoading(false);
      }
    }

    if (isAuthenticated || isAdmin) {
      loadOrder();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id, isAuthenticated, isAdmin]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-mocha-200 rounded-xl"></div>
        <div className="h-36 bg-mocha-200 rounded-3xl"></div>
        <div className="h-64 bg-mocha-200 rounded-3xl"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blush-100 text-blush-700 flex items-center justify-center mx-auto text-2xl">
          📦
        </div>
        <h2 className="font-serif text-3xl font-light text-mocha-950">
          {error || 'Order Not Found'}
        </h2>
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-mocha-900 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
      </div>
    );
  }

  const orderRef = order.orderId || order.id;
  const isCancelled = (order.status || '').toLowerCase() === 'cancelled';
  const currentStep = getStepIndex(order.status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-mocha-200">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-mocha-500 hover:text-blush-700 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-mocha-950 tracking-tight">
            Order {orderRef}
          </h1>
          <p className="text-xs text-mocha-500 font-mono mt-1">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-blush-100 border border-blush-200 text-blush-800 font-mono uppercase tracking-wider">
          <CheckCircle2 className="w-3.5 h-3.5 text-blush-600" />
          {order.status || 'Confirmed'}
        </span>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-3xl border border-mocha-200 p-6 sm:p-8 shadow-xs space-y-6">
        <h2 className="font-serif text-xl text-mocha-950">Fulfillment Timeline</h2>

        {isCancelled ? (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono">
            <XCircle className="w-5 h-5 shrink-0" />
            <span>This order has been cancelled.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const completed = idx <= currentStep;
                const active = idx === currentStep;
                return (
                  <div
                    key={step.key}
                    className={`p-4 rounded-2xl border transition-all ${
                      active
                        ? 'border-blush-400 bg-blush-50/70 shadow-2xs'
                        : completed
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-mocha-200 bg-[#FAF7F2] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon
                        className={`w-5 h-5 ${
                          active
                            ? 'text-blush-700'
                            : completed
                            ? 'text-emerald-700'
                            : 'text-mocha-400'
                        }`}
                      />
                      <span className="text-[10px] font-mono text-mocha-400">
                        0{idx + 1}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-mono uppercase tracking-wider font-bold ${
                        completed ? 'text-mocha-950' : 'text-mocha-400'
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="w-full h-2 bg-mocha-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 via-blush-500 to-mocha-900 rounded-full transition-all duration-500"
                style={{ width: `${((currentStep + 1) / TIMELINE_STEPS.length) * 100}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-mocha-200 p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-xl text-mocha-950 pb-3 border-b border-mocha-100">
            Items in This Order ({order.items?.length || 0})
          </h2>

          <div className="divide-y divide-mocha-100">
            {order.items?.map((item, idx) => (
              <div
                key={`${item.id || idx}`}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
                    }}
                    className="w-16 h-16 rounded-2xl object-cover bg-mocha-50 shrink-0"
                  />
                  <div>
                    <Link
                      to={`/product/${item.id}`}
                      className="font-serif font-bold text-base text-mocha-950 hover:text-blush-700 transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-mocha-500 font-mono text-[11px] mt-0.5">
                      {item.category ? `${item.category} • ` : ''}Qty: {item.quantity} ×{' '}
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-mono font-bold text-sm text-mocha-950">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(item, 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-mocha-300 text-mocha-800 hover:border-blush-400 hover:text-blush-700 font-semibold text-xs uppercase tracking-wider font-mono transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> Buy Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & Destination */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-mocha-200 p-6 shadow-xs space-y-4 text-xs">
            <h3 className="font-serif text-lg text-mocha-950 pb-2 border-b border-mocha-100">
              Order Summary
            </h3>

            <div className="space-y-2 text-mocha-700">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-mono font-bold uppercase inline-flex items-center gap-1 text-mocha-900">
                  <CreditCard className="w-3.5 h-3.5 text-mocha-500" />
                  {order.paymentMethod || 'UPI'}
                </span>
              </div>
              <div className="pt-2 border-t border-mocha-100 flex justify-between items-baseline text-mocha-950">
                <span className="font-serif font-bold text-sm">Total Paid</span>
                <span className="font-mono font-bold text-xl">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>

            {order.shippingAddress && (
              <div className="pt-4 border-t border-mocha-100 space-y-1.5">
                <h4 className="font-mono text-[10px] uppercase tracking-wider text-mocha-400 font-bold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blush-600" /> Shipping Address
                </h4>
                <p className="font-semibold text-mocha-900">
                  {order.shippingAddress.fullName}
                </p>
                {order.shippingAddress.phone && (
                  <p className="text-mocha-600 font-mono">{order.shippingAddress.phone}</p>
                )}
                <p className="text-mocha-600 leading-relaxed">
                  {[
                    order.shippingAddress.street,
                    order.shippingAddress.city,
                    order.shippingAddress.state,
                    order.shippingAddress.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
