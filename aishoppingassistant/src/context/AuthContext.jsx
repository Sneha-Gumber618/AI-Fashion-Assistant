import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNotification } from './NotificationContext';
import {
  loginUserAPI,
  registerUserAPI,
  getMeAPI,
  updateProfileAPI,
  fetchOrdersFromAPI,
  createOrderAPI,
  updateOrderStatusAPI,
  classifyApiError,
} from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'shopai_auth_token';
const USER_KEY = 'shopai_user';
const ADMIN_TOKEN_KEY = 'shopai_admin_token';
const ADMIN_USER_KEY = 'shopai_admin_user';
const GUEST_KEY = 'shopai_is_guest';

function isTokenExpired(token) {
  try {
    const decoded = jwtDecode(token);
    return decoded.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function getStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return null;
  }
  return token;
}

function getStoredAdminToken() {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    return null;
  }
  return token;
}

function normalizeOrder(ord) {
  if (!ord) return ord;
  const orderId = ord.orderId || ord.id || ord._id;
  return {
    ...ord,
    id: orderId,
    orderId,
    createdAt: ord.createdAt || new Date().toISOString(),
  };
}

export function AuthProvider({ children }) {
  const { showToast, triggerMobilePush } = useNotification();

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const isGuestStored = sessionStorage.getItem(GUEST_KEY);
      if (isGuestStored === 'true') {
        return { id: 'guest_user', name: 'Guest Explorer', role: 'guest', isGuest: true };
      }

      const token = getStoredToken();
      if (!token) return null;

      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const token = getStoredAdminToken();
      if (!token) return null;

      const saved = localStorage.getItem(ADMIN_USER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed?.role === 'admin' ? parsed : null;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('shopai_orders');
      if (saved) return JSON.parse(saved).map(normalizeOrder);

      return [
        {
          id: 'ORD-894210',
          orderId: 'ORD-894210',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'In Transit',
          totalAmount: 2499,
          items: [
            {
              id: 4,
              name: 'AeroBeat Headphones',
              price: 2499,
              quantity: 1,
              category: 'Electronics',
              image: '/images/aerobeat.jpg',
            },
          ],
          shippingAddress: {
            fullName: 'Alex Johnson',
            phone: '9876543210',
            street: '42 Orchid Blossom Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560100',
          },
          paymentMethod: 'UPI',
        },
      ];
    } catch {
      return [];
    }
  });
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('shopai_orders', JSON.stringify(orders));
  }, [orders]);

  const isGuest = Boolean(currentUser?.isGuest || currentUser?.role === 'guest');
  const isAuthenticated = Boolean(currentUser && !isGuest);
  const isAdmin = Boolean(
    (adminUser && adminUser.role === 'admin') || (currentUser && currentUser.role === 'admin')
  );
  const viewRole = isAdmin ? 'admin' : 'customer';

  const refreshOrders = useCallback(async () => {
    const hasToken = Boolean(getStoredToken() || getStoredAdminToken());
    if (!hasToken) return;

    setOrdersLoading(true);
    try {
      const res = await fetchOrdersFromAPI();
      if (res?.success && Array.isArray(res.data)) {
        setOrders(res.data.map(normalizeOrder));
      }
    } catch {
      // Keep localStorage orders as resilient fallback
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated || isAdmin) {
      refreshOrders();
    }
  }, [isAuthenticated, isAdmin, refreshOrders]);

  useEffect(() => {
    const handleUnauthorized = (event) => {
      const detail = event?.detail || {};
      const clearedAdmin = Boolean(detail.clearedAdmin);
      const clearedUser = detail.clearedUser !== false;

      if (clearedAdmin) {
        setAdminUser(null);
      }
      if (clearedUser && !isGuest) {
        setCurrentUser(null);
      }
      if ((clearedUser && !isGuest) || clearedAdmin) {
        showToast('Your session has expired. Please log in again.', 'warning');
      }
    };

    window.addEventListener('shopai:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('shopai:unauthorized', handleUnauthorized);
  }, [showToast, isGuest]);

  useEffect(() => {
    const userToken = isGuest ? null : getStoredToken();
    const adminToken = getStoredAdminToken();
    if (!userToken && !adminToken) return undefined;

    let active = true;

    if (userToken) {
      getMeAPI(userToken)
        .then(({ user }) => {
          if (active && user) {
            localStorage.setItem(USER_KEY, JSON.stringify(user));
            setCurrentUser(user);
          }
        })
        .catch((error) => {
          if (error.response?.status === 404) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            if (active) setCurrentUser(null);
          } else if (error.response?.status !== 401) {
            console.error('[Auth] Could not verify the saved session:', error);
          }
        });
    }

    if (adminToken && adminToken !== userToken) {
      getMeAPI(adminToken)
        .then(({ user }) => {
          if (active && user?.role === 'admin') {
            localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
            setAdminUser(user);
          }
        })
        .catch((error) => {
          if (error.response?.status === 404) {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            localStorage.removeItem(ADMIN_USER_KEY);
            if (active) setAdminUser(null);
          } else if (error.response?.status !== 401) {
            console.error('[Auth] Could not verify the saved admin session:', error);
          }
        });
    }

    return () => {
      active = false;
    };
  }, [isGuest]);

  const continueAsGuest = useCallback(() => {
    sessionStorage.setItem(GUEST_KEY, 'true');
    const guestObj = { id: 'guest_' + Date.now(), name: 'Guest Explorer', role: 'guest', isGuest: true };
    setCurrentUser(guestObj);
    showToast('Browsing catalog as Guest. Sign in when ready to view full details or purchase! ✨', 'info');
    return guestObj;
  }, [showToast]);

  const login = useCallback(async (email, password) => {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail || !password) {
      const msg = 'Please enter both email and password.';
      showToast(msg, 'error');
      return { success: false, code: 'VALIDATION_ERROR', unreachable: false, message: msg };
    }

    try {
      const data = await loginUserAPI({ email: cleanEmail, password });

      if (data.success) {
        sessionStorage.removeItem(GUEST_KEY);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setCurrentUser(data.user);

        if (data.user.role === 'admin') {
          localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
          localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
          setAdminUser(data.user);
        }

        showToast(`Welcome back, ${data.user.name}! ✨`, 'success');
        return { success: true, user: data.user };
      }
      const msg = data.message || 'Invalid credentials. Please try again.';
      showToast(msg, 'error');
      return { success: false, code: 'INVALID_CREDENTIALS', unreachable: false, message: msg };
    } catch (error) {
      const classified = classifyApiError(error, 'Invalid email or password. Please try again.');
      showToast(classified.message, 'error');
      return { success: false, ...classified };
    }
  }, [showToast]);

  const register = useCallback(async (name, email, password) => {
    if (!name || !email || !password) {
      const msg = 'Please complete all required fields.';
      showToast(msg, 'error');
      return { success: false, code: 'VALIDATION_ERROR', unreachable: false, message: msg };
    }

    try {
      const data = await registerUserAPI({ name, email, password });

      if (data.success) {
        sessionStorage.removeItem(GUEST_KEY);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setCurrentUser(data.user);
        showToast('Account created successfully! Welcome to ShopAI 🚀', 'success');
        return { success: true, user: data.user };
      }
      const msg = data.message || 'Registration failed. Please try again.';
      showToast(msg, 'error');
      return { success: false, code: 'API_ERROR', unreachable: false, message: msg };
    } catch (error) {
      const classified = classifyApiError(error, 'Registration failed. Please try again.');
      showToast(classified.message, 'error');
      return { success: false, ...classified };
    }
  }, [showToast]);

  const adminLogin = useCallback(async (email, password) => {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail || !password) {
      const msg = 'Please provide both administrator email and security password.';
      showToast(msg, 'error');
      return { success: false, code: 'VALIDATION_ERROR', unreachable: false, message: msg };
    }

    try {
      const data = await loginUserAPI({ email: cleanEmail, password });

      if (data.success) {
        if (data.user.role !== 'admin') {
          const errMessage = 'Access Forbidden: Customer credentials are not authorized for Administrator Portal.';
          showToast(errMessage, 'error');
          return { success: false, code: 'FORBIDDEN', unreachable: false, message: errMessage };
        }

        localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
        setAdminUser(data.user);
        showToast(`Welcome to Atelier Merchant Portal, ${data.user.name}! ⚙️`, 'success');
        return { success: true, user: data.user };
      }
      const msg = data.message || 'Invalid credentials.';
      showToast(msg, 'error');
      return { success: false, code: 'INVALID_CREDENTIALS', unreachable: false, message: msg };
    } catch (error) {
      const classified = classifyApiError(error, 'Invalid administrator credentials. Please try again.');
      showToast(classified.message, 'error');
      return { success: false, ...classified };
    }
  }, [showToast]);

  const adminLogout = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    setAdminUser(null);
    if (currentUser?.role === 'admin') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setCurrentUser(null);
    }
    showToast('Administrator logged out successfully.', 'info');
  }, [showToast, currentUser]);

  const logout = useCallback(() => {
    sessionStorage.removeItem(GUEST_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (currentUser?.role === 'admin') {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
      setAdminUser(null);
    }
    setCurrentUser(null);
    showToast('You have been logged out.', 'info');
  }, [showToast, currentUser]);

  const updateProfile = useCallback(async (data) => {
    let updatedUser = null;
    try {
      const res = await updateProfileAPI({
        name: data.name,
        address: data.address,
      });
      if (res?.success && res?.user) {
        updatedUser = res.user;
      }
    } catch (error) {
      if (error?.response) {
        const classified = classifyApiError(error, 'Could not update profile.');
        showToast(classified.message, 'error');
        return false;
      }
      // Fall back to local state update when backend is unreachable
    }

    setCurrentUser((prev) => {
      const merged = updatedUser ? { ...prev, ...updatedUser } : { ...prev, ...data };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
    showToast('Profile updated successfully.', 'success');
    return true;
  }, [showToast]);

  const placeOrder = useCallback(async (orderDetails) => {
    let createdOrder = null;
    try {
      const res = await createOrderAPI({
        ...orderDetails,
        userId: currentUser?.id,
        userEmail: currentUser?.email || orderDetails?.shippingAddress?.email,
      });
      if (res?.success && res?.data) {
        createdOrder = normalizeOrder(res.data);
      }
    } catch {
      // Fall back to local order creation if backend is unreachable
    }

    if (!createdOrder) {
      const fallbackId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      createdOrder = normalizeOrder({
        id: fallbackId,
        orderId: fallbackId,
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        ...orderDetails,
      });
    }

    setOrders((prev) => [createdOrder, ...prev]);

    triggerMobilePush({
      title: `🛵 Order ${createdOrder.id} Placed!`,
      message: `Your order of ₹${createdOrder.totalAmount} was placed successfully. Preparing dispatch!`,
      type: 'order',
      link: `/orders/${createdOrder.id}`,
      badgeText: 'Order Tracking',
    });

    return createdOrder;
  }, [currentUser, triggerMobilePush]);

  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    try {
      await updateOrderStatusAPI(orderId, newStatus);
    } catch {
      // Fall back to local state update when backend is unreachable
    }

    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId || ord.orderId === orderId ? { ...ord, status: newStatus } : ord
      )
    );

    triggerMobilePush({
      title: `🛵 Shipment Milestone: ${newStatus}`,
      message: `Order #${orderId} is now ${newStatus}! Tap to track live shipment.`,
      type: 'order',
      link: `/orders/${orderId}`,
      badgeText: 'Live Tracking',
    });

    showToast(`Order #${orderId} status updated to ${newStatus}!`, 'success');
  }, [showToast, triggerMobilePush]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        adminUser,
        isAuthenticated,
        isGuest,
        isAdmin,
        viewRole,
        continueAsGuest,
        login,
        register,
        logout,
        adminLogin,
        adminLogout,
        updateProfile,
        orders,
        ordersLoading,
        refreshOrders,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
