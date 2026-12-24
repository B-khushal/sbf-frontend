import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { ValentineProvider } from '@/contexts/ValentineContext';
import { SeasonalCampaignProvider } from '@/contexts/SeasonalCampaignContext';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { GoogleOAuthProvider } from '@react-oauth/google';
import ErrorBoundary from '@/components/ErrorBoundary';
import MainLayout from './components/MainLayout';
import CartAddAnimationOverlay from './components/CartAddAnimationOverlay';
import MobileBottomNav from '@/components/MobileBottomNav';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import ProtectedRoute from '@/components/ProtectedRoute';
import useCart from '@/hooks/use-cart';
import CartLoader from '@/components/CartLoader';
import PwaInstallManager from '@/components/PwaInstallManager';
import ScrollToTop from '@/components/ScrollToTop';
import ActivityRouteTracker from '@/components/ActivityRouteTracker';
import PendingReviewGate from '@/components/reviews/PendingReviewGate';
import DynamicSeoOverride, { normalizeClientPath, usePublicStaticPages } from '@/components/DynamicSeoOverride';

// Core homepage loads eagerly; all other routes are code-split via React.lazy
import HomePage from "./pages/HomePage";
import { HYDERABAD_LOCATIONS } from "./data/hyderabadLocationsData";
import { HYDERABAD_CAKE_LOCATIONS } from "./data/hyderabadCakeLocationsData";

const NotFound = lazy(() => import("./pages/NotFound"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const CakesCategoryPage = lazy(() => import("./pages/CakesCategoryPage"));
const CombosCategoryPage = lazy(() => import("./pages/CombosCategoryPage"));
const ShippingPage = lazy(() => import("./pages/ShippingPrivacy"));
const RefundPolicyPage = lazy(() => import("./pages/RefundPolicyPage"));
const CancellationPolicyPage = lazy(() => import("./pages/CancellationPolicyPage"));
const OccasionProductsPage = lazy(() =>
  import("./pages/OccasionProductsPage").then((m) => ({ default: m.OccasionProductsPage }))
);
const HyderabadDeliveryPage = lazy(() => import("./pages/HyderabadDeliveryPage"));
const SecunderabadDeliveryPage = lazy(() => import("./pages/SecunderabadDeliveryPage"));
const LocalDeliveryAreaPage = lazy(() => import("./pages/LocalDeliveryAreaPage"));
const LocalCakeDeliveryPage = lazy(() => import("./pages/LocalCakeDeliveryPage"));
const CustomStaticPage = lazy(() => import("./pages/CustomStaticPage"));

// Lazy-loaded auth and consent pages
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const VendorConsentPage = lazy(() => import("./pages/VendorConsentPage"));

// Lazy loaded pages with better organization
const ProductPage = lazy(() => import('./pages/ProductPage'));
const ProductReviewsPage = lazy(() => import('./pages/ProductReviewsPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const WishlistPage = lazy(() => import("./pages/wishlist"));

// Auth Pages (lazy loaded)
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));

// Legal Pages (lazy loaded)
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const AdminFaqManagement = lazy(() => import("./pages/Admin/FaqManagement"));
const DatabaseMigrationPage = lazy(() => import("./pages/Admin/DatabaseMigration/DatabaseMigrationPage"));
const AdminSeoManagement = lazy(() => import("./pages/Admin/SeoManagement"));

// Checkout Pages (lazy loaded as they're rarely used immediately)
const CheckoutShippingPage = lazy(() => import("./pages/CheckoutShippingPage"));
const CheckoutPaymentPage = lazy(() => import("./pages/CheckoutPaymentPage"));
const CheckoutConfirmationPage = lazy(() => import("./pages/CheckoutConfirmationPage"));
const InvoiceDownloadRedirect = lazy(() => import("./pages/InvoiceDownloadRedirect"));

// Admin Pages (heavily lazy loaded as they're admin-only)
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminDashboardHome = lazy(() => import("./pages/Admin/Dashboard"));
const DeliveryPartners = lazy(() => import("./pages/Admin/DeliveryPartners"));
const ActiveDeliveries = lazy(() => import("./pages/Admin/ActiveDeliveries"));
const DeliveryAnalytics = lazy(() => import("./pages/Admin/DeliveryAnalytics"));
const PartnerEarnings = lazy(() => import("./pages/Admin/PartnerEarnings"));
const DeliveryZones = lazy(() => import("./pages/Admin/DeliveryZones"));
const DeliverySettingsPage = lazy(() => import("./pages/Admin/DeliverySettingsPage"));
const AssignmentRules = lazy(() => import("./pages/Admin/AssignmentRules"));
const TrackOrderPage = lazy(() => import("./pages/TrackOrderPage"));
const AdminProducts = lazy(() => import("./pages/Admin/Products"));
const DiscountedProductsPage = lazy(() => import("./pages/Admin/DiscountedProductsPage"));
const ProductsLayout = lazy(() => import("./pages/Admin/ProductsLayout"));
const ProductsOverview = lazy(() => import("./pages/Admin/ProductsOverview"));
const BouquetsPage = lazy(() => import("./pages/Admin/BouquetsPage"));
const CakesPage = lazy(() => import("./pages/Admin/CakesPage"));
const PlantsPage = lazy(() => import("./pages/Admin/PlantsPage"));
const ChocolatesPage = lazy(() => import("./pages/Admin/ChocolatesPage"));
const HampersBuilderPage = lazy(() => import("./pages/Admin/HampersBuilderPage"));
const ComboBuilderPage = lazy(() => import("./pages/Admin/ComboBuilderPage"));
const CombosCatalogPage = lazy(() => import("./pages/Admin/CombosCatalogPage"));
const CollectionsPage = lazy(() => import("./pages/Admin/CollectionsPage"));
const InventoryPage = lazy(() => import("./pages/Admin/InventoryPage"));
const CatalogSettingsPage = lazy(() => import("./pages/Admin/CatalogSettingsPage"));
const AdminOrders = lazy(() => import("./pages/Admin/Orders"));
const AdminReviews = lazy(() => import("./pages/Admin/Reviews"));
const AdminTodayOrders = lazy(() => import("./pages/Admin/TodayOrders"));
const AdminUsers = lazy(() => import("./pages/Admin/Users"));
const AdminVendorManagement = lazy(() => import("./pages/Admin/VendorManagement"));
const AdminVendorDetailsPage = lazy(() => import("./pages/Admin/VendorDetailsPage"));
const OrderDetailsPage = lazy(() => import("./pages/Admin/OrderDetailsPage"));
const AdminSettingsPage = lazy(() => import("./pages/AdminSettingsPage"));
const FCMNotificationTestPage = lazy(() => import("./pages/Admin/FCMNotificationTestPage"));
const Analytics = lazy(() => import("./pages/Admin/Analytics"));
const PromoCodes = lazy(() => import("./pages/Admin/PromoCodes"));
const OffersManager = lazy(() => import("./pages/Admin/OffersManager"));
const HolidayManagement = lazy(() => import("./pages/Admin/HolidayManagement"));
const AdminAddonPage = lazy(() => import("./pages/Admin/AddonManagement"));
const AddonFormPage = lazy(() => import("./pages/Admin/AddonForm"));
const ProductForm = lazy(() => import('@/pages/Admin/ProductForm'));
const ProductApproval = lazy(() => import('@/pages/Admin/ProductApproval'));
const UserViewPage = lazy(() => import('./pages/Admin/UserViewPage'));
const UserAddPage = lazy(() => import('./pages/Admin/UserAddPage'));
const AdminCategories = lazy(() => import('./pages/Admin/Categories'));
const ProductOrderArrangementPage = lazy(() => import('./pages/Admin/ProductOrderArrangementPage'));
const SearchAnalyticsPage = lazy(() => import('./pages/Admin/SearchAnalyticsPage'));
const CategoryForm = lazy(() => import('./pages/Admin/CategoryForm'));
const CategoryResolver = lazy(() => import('./pages/CategoryResolver'));
const UserEditPage = lazy(() => import('./pages/Admin/UserEditPage'));
const UserActivityLogs = lazy(() => import('./pages/Admin/UserActivityLogs'));
const StaffList = lazy(() => import('./pages/Admin/StaffList'));
const StaffAdd = lazy(() => import('./pages/Admin/StaffAdd'));
const RolesPermissions = lazy(() => import('./pages/Admin/RolesPermissions'));
const AttendanceLogs = lazy(() => import('./pages/Admin/AttendanceLogs'));
const LoginSessions = lazy(() => import('./pages/Admin/LoginSessions'));
const ValentineManagement = lazy(() => import('./pages/Admin/ValentineManagement'));
const ValentineAnalyticsDashboard = lazy(() => import('./pages/Admin/ValentineAnalytics'));
const SeasonalCampaigns = lazy(() => import('./pages/Admin/SeasonalCampaigns'));
const SeasonalCampaignForm = lazy(() => import('./pages/Admin/SeasonalCampaignForm'));
const AdminOccasions = lazy(() => import('./pages/Admin/Occasions'));
const SitemapViewerPage = lazy(() => import('./pages/SitemapViewerPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const PlantsCollectionPage = lazy(() => import('./pages/PlantsCollectionPage'));

// Valentine Pages
const ValentineSpecialPage = lazy(() => import('./pages/ValentineSpecialPage'));
const ValentineShopPage = lazy(() => import('./pages/ValentineShopPage'));
const ValentineProductDetailsPage = lazy(() => import('./pages/ValentineProductDetailsPage'));

// Vendor Pages (lazy loaded as they're vendor-only)
const VendorPage = lazy(() => import("./pages/VendorPage"));
const VendorDashboard = lazy(() => import("./pages/Vendor/VendorDashboard"));
const VendorRegistration = lazy(() => import("./pages/Vendor/VendorRegistration"));
const VendorLayout = lazy(() => import("./components/VendorLayout"));
const VendorProtectedRoute = lazy(() => import("./components/VendorProtectedRoute"));
const VendorProducts = lazy(() => import('./pages/Vendor/VendorProducts'));
const VendorOrders = lazy(() => import('./pages/Vendor/VendorOrders'));
const VendorAnalytics = lazy(() => import('./pages/Vendor/VendorAnalytics'));
const VendorPayouts = lazy(() => import('./pages/Vendor/VendorPayouts'));
const VendorSettings = lazy(() => import('./pages/Vendor/VendorSettings'));
const VendorProfile = lazy(() => import('./pages/Vendor/VendorProfile'));

// Marketing Panel Pages (lazy loaded)
const MarketingLayout = lazy(() => import('./layouts/MarketingLayout'));
const MarketingDashboard = lazy(() => import('./pages/Marketing/MarketingDashboard'));
const LiveVisitorsPage = lazy(() => import('./pages/Marketing/LiveVisitorsPage'));
const CustomerIntelligencePage = lazy(() => import('./pages/Marketing/CustomerIntelligencePage'));
const CustomerJourneysPage = lazy(() => import('./pages/Marketing/CustomerJourneysPage'));
const ConversionFunnelPage = lazy(() => import('./pages/Marketing/ConversionFunnelPage'));
const ProductAnalyticsPage = lazy(() => import('./pages/Marketing/ProductAnalyticsPage'));
const SearchIntelligencePage = lazy(() => import('./pages/Marketing/SearchIntelligencePage'));
const CartIntelligencePage = lazy(() => import('./pages/Marketing/CartIntelligencePage'));
const CampaignAnalyticsPage = lazy(() => import('./pages/Marketing/CampaignAnalyticsPage'));
const AudienceSegmentsPage = lazy(() => import('./pages/Marketing/AudienceSegmentsPage'));
const AttributionPage = lazy(() => import('./pages/Marketing/AttributionPage'));
const CohortRetentionPage = lazy(() => import('./pages/Marketing/CohortRetentionPage'));
const MarketingOpportunitiesPage = lazy(() => import('./pages/Marketing/MarketingOpportunitiesPage'));
const MarketingEventsFeedPage = lazy(() => import('./pages/Marketing/MarketingEventsFeedPage'));
const MarketingReportsPage = lazy(() => import('./pages/Marketing/MarketingReportsPage'));
const MarketingSettingsPage = lazy(() => import('./pages/Marketing/MarketingSettingsPage'));

// Optimize QueryClient for better performance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 15 * 60 * 1000, // 15 minutes (formerly cacheTime)
      retry: 3, // Retry up to 3 times on slow/flaky internet connections
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // Exponential backoff (1s, 2s, 4s, 8s)
      refetchOnWindowFocus: false,
      refetchOnReconnect: true, // Auto-refetch when internet reconnects
    },
  },
});

// Enhanced loading component
const LoadingFallback = ({ message = "Loading..." }: { message?: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bloom-blue-50 via-bloom-pink-50 to-bloom-green-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
      <p className="text-gray-600 text-lg">{message}</p>
    </div>
  </div>
);

const TestModeBanner = () => (
  <div className="w-full bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs sm:text-sm font-medium text-amber-900">
    TEST MODE: This store is in testing. Do not place real orders or enter real payment details.
  </div>
);

const NON_INDEXABLE_ROUTE_REGEX =
  /^\/(admin|dashboard|vendor|vendors-consent|marketing|checkout|cart|orders|profile|account|wishlist|login|signup|register|forgot-password|track)(\/|$)/i;

const PrivateRouteNoIndex = () => {
  const { pathname } = useLocation();
  if (!NON_INDEXABLE_ROUTE_REGEX.test(pathname)) return null;
  const isWishlist = /^\/wishlist(\/|$)/i.test(pathname);
  return (
    <Helmet>
      <meta name="robots" content={isWishlist ? "noindex, follow" : "noindex, nofollow"} />
    </Helmet>
  );
};

const CustomPageOrOccasionRoute = () => {
  const { pathname } = useLocation();
  const { data: pages } = usePublicStaticPages();
  const cleanPath = normalizeClientPath(pathname);
  const hasCustomPage = (pages || []).some(
    (p) => !p.isBuiltin && p.isPublished !== false && normalizeClientPath(p.path) === cleanPath
  );
  return hasCustomPage ? <CustomStaticPage /> : <OccasionProductsPage />;
};

const handleGoogleScriptLoadError = () => {
  console.warn('Google OAuth script failed to load');
};

const App = () => {
  // Check for order data in sessionStorage and restore it
  useEffect(() => {
    try {
      // Check if we're on the confirmation page
      if (window.location.pathname === '/checkout/confirmation') {
        const backupOrder = sessionStorage.getItem('backup_order');

        if (backupOrder && !localStorage.getItem('lastOrder')) {
          localStorage.setItem('lastOrder', backupOrder);
        }
      }
    } catch (error) {
      console.error('App: Error checking for backup order data:', error);
    }
  }, []);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider
          clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "246004709667-1a33cbkt2b2hq2m1foav1b3j4fsvilef.apps.googleusercontent.com"}
          onScriptLoadError={handleGoogleScriptLoadError}
        >
          <AuthProvider>
            <CartLoader />
            <CurrencyProvider>
              <SettingsProvider>
                <ValentineProvider>
                <SeasonalCampaignProvider>
                <NotificationProvider>
                  <TooltipProvider>
                    <Toaster />
                    <Sonner />
                    <BrowserRouter>
                      <PrivateRouteNoIndex />
                      <PwaInstallManager />
                      <ScrollToTop />
                      <ActivityRouteTracker />
                      <CartAddAnimationOverlay />
                      <Suspense fallback={<LoadingFallback />}>
                        <Routes>
                          {/* Legal Pages */}
                          <Route path="/terms" element={
                            <Suspense fallback={<LoadingFallback />}>
                              <TermsPage />
                            </Suspense>
                          } />
                          <Route path="/shipping" element={<ShippingPage />} />
                          <Route path="/privacy" element={
                            <Suspense fallback={<LoadingFallback />}>
                              <PrivacyPage />
                            </Suspense>
                          } />
                          <Route path="/refund-policy" element={<RefundPolicyPage />} />
                          <Route path="/returns" element={<Navigate to="/refund-policy" replace />} />
                          <Route path="/cancellation-policy" element={<CancellationPolicyPage />} />
                          <Route path="/faq" element={
                            <Suspense fallback={<LoadingFallback message="Loading FAQs..." />}>
                              <FaqPage />
                            </Suspense>
                          } />
                          <Route path="/faqs" element={<Navigate to="/faq" replace />} />
                          <Route path="/forgot-password" element={
                            <Suspense fallback={<LoadingFallback />}>
                              <ForgotPasswordPage />
                            </Suspense>
                          } />

                          {/* Direct Invoice Download Routes */}
                          <Route path="/api/orders/:id/invoice" element={
                            <Suspense fallback={<LoadingFallback message="Loading invoice..." />}>
                              <InvoiceDownloadRedirect />
                            </Suspense>
                          } />
                          <Route path="/orders/:id/invoice" element={
                            <Suspense fallback={<LoadingFallback message="Loading invoice..." />}>
                              <InvoiceDownloadRedirect />
                            </Suspense>
                          } />

                          {/* Checkout Routes */}
                          <Route path="/checkout/shipping" element={
                            <Suspense fallback={<LoadingFallback message="Loading checkout..." />}>
                              <CheckoutShippingPage />
                            </Suspense>
                          } />
                          <Route path="/checkout/payment" element={
                            <Suspense fallback={<LoadingFallback message="Processing payment..." />}>
                              <CheckoutPaymentPage />
                            </Suspense>
                          } />
                          <Route path="/checkout/confirmation" element={
                            <Suspense fallback={<LoadingFallback message="Loading confirmation..." />}>
                              <CheckoutConfirmationPage />
                            </Suspense>
                          } />

                          {/* Auth Routes */}
                          <Route path="/login" element={<LoginPage />} />
                          <Route path="/signup" element={<SignupPage />} />
                          <Route path="/register" element={<Navigate to="/signup" replace />} />
                          <Route path="/vendors-consent" element={
                            <ProtectedRoute>
                              <VendorConsentPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/profile" element={
                            <ProtectedRoute>
                              <Suspense fallback={<LoadingFallback message="Loading profile..." />}>
                                <ProfilePage />
                              </Suspense>
                            </ProtectedRoute>
                          } />
                          <Route path="/account" element={
                            <ProtectedRoute>
                              <Navigate to="/profile" replace />
                            </ProtectedRoute>
                          } />
                          <Route path="/orders" element={
                            <ProtectedRoute>
                              <Navigate to="/profile?tab=orders" replace />
                            </ProtectedRoute>
                          } />

                          <Route path="/track/:orderNumber" element={
                            <Suspense fallback={<LoadingFallback message="Loading tracking details..." />}>
                              <TrackOrderPage />
                            </Suspense>
                          } />

                          {/* Admin Panel Routes - Protected and Lazy Loaded */}
                          <Route path="/admin" element={
                            <ProtectedRoute requiredRole="admin">
                              <Suspense fallback={<LoadingFallback message="Loading admin panel..." />}>
                                <AdminDashboard />
                              </Suspense>
                            </ProtectedRoute>
                          }>
                            <Route index element={
                              <Suspense fallback={<LoadingFallback message="Loading dashboard..." />}>
                                <AdminDashboardHome />
                              </Suspense>
                            } />
                            <Route path="products" element={
                              <Suspense fallback={<LoadingFallback message="Loading catalog..." />}>
                                <ProductsLayout />
                              </Suspense>
                            }>
                              <Route index element={<ProductsOverview />} />
                              <Route path="overview" element={<ProductsOverview />} />
                              <Route path="all" element={<AdminProducts />} />
                              <Route path="discounted" element={<DiscountedProductsPage />} />
                              <Route path="bouquets" element={<BouquetsPage />} />
                              <Route path="cakes" element={<CakesPage />} />
                              <Route path="plants" element={<PlantsPage />} />
                              <Route path="chocolates" element={<ChocolatesPage />} />
                              <Route path="hampers" element={<HampersBuilderPage />} />
                              <Route path="combos" element={<CombosCatalogPage />} />
                              <Route path="combos/builder" element={<Navigate to="/admin/products/new?category=combos" replace />} />
                              <Route path="combos/new" element={<Navigate to="/admin/products/new?category=combos" replace />} />
                              <Route path="addons" element={<AdminAddonPage />} />
                              <Route path="categories" element={<AdminCategories />} />
                              <Route path="collections" element={<CollectionsPage />} />
                              <Route path="inventory" element={<InventoryPage />} />
                              <Route path="order-arrangement" element={<ProductOrderArrangementPage />} />
                              <Route path="search-analytics" element={<SearchAnalyticsPage />} />
                              <Route path="reviews" element={<AdminReviews />} />
                              <Route path="settings" element={<CatalogSettingsPage />} />
                            </Route>
                             <Route path="categories" element={
                              <Suspense fallback={<LoadingFallback message="Loading categories..." />}>
                                <AdminCategories />
                              </Suspense>
                            } />
                            <Route path="occasions" element={
                              <Suspense fallback={<LoadingFallback message="Loading occasions..." />}>
                                <AdminOccasions />
                              </Suspense>
                            } />
                            <Route path="categories/new" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <CategoryForm />
                              </Suspense>
                            } />
                            <Route path="categories/edit/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <CategoryForm />
                              </Suspense>
                            } />
                            <Route path="products/new" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <ProductForm />
                              </Suspense>
                            } />
                            <Route path="products/edit/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <ProductForm />
                              </Suspense>
                            } />
                            <Route path="product-approval" element={
                              <Suspense fallback={<LoadingFallback message="Loading approvals..." />}>
                                <ProductApproval />
                              </Suspense>
                            } />
                            <Route path="orders" element={
                              <Suspense fallback={<LoadingFallback message="Loading orders..." />}>
                                <AdminOrders />
                              </Suspense>
                            } />
                            <Route path="reviews" element={
                              <Suspense fallback={<LoadingFallback message="Loading reviews..." />}>
                                <AdminReviews />
                              </Suspense>
                            } />
                            <Route path="orders/today" element={
                              <Suspense fallback={<LoadingFallback message="Loading today\'s orders..." />}>
                                <AdminTodayOrders />
                              </Suspense>
                            } />
                            <Route path="users" element={
                              <Suspense fallback={<LoadingFallback message="Loading users..." />}>
                                <AdminUsers />
                              </Suspense>
                            } />
                            <Route path="users/view/:userId" element={
                              <Suspense fallback={<LoadingFallback message="Loading user details..." />}>
                                <UserViewPage />
                              </Suspense>
                            } />
                            <Route path="users/add" element={
                              <Suspense fallback={<LoadingFallback message="Loading add user form..." />}>
                                <UserAddPage />
                              </Suspense>
                            } />
                            <Route path="users/edit/:userId" element={
                              <Suspense fallback={<LoadingFallback message="Loading user edit form..." />}>
                                <UserEditPage />
                              </Suspense>
                            } />
                            <Route path="activity-logs" element={
                              <Suspense fallback={<LoadingFallback message="Loading activity logs..." />}>
                                <UserActivityLogs />
                              </Suspense>
                            } />
                            <Route path="staff" element={
                              <Suspense fallback={<LoadingFallback message="Loading staff list..." />}>
                                <StaffList />
                              </Suspense>
                            } />
                            <Route path="staff/add" element={
                              <Suspense fallback={<LoadingFallback message="Loading add staff page..." />}>
                                <StaffAdd />
                              </Suspense>
                            } />
                            <Route path="staff/roles" element={
                              <Suspense fallback={<LoadingFallback message="Loading roles & permissions..." />}>
                                <RolesPermissions />
                              </Suspense>
                            } />
                            <Route path="staff/attendance" element={
                              <Suspense fallback={<LoadingFallback message="Loading attendance logs..." />}>
                                <AttendanceLogs />
                              </Suspense>
                            } />
                            <Route path="staff/logs" element={
                              <Suspense fallback={<LoadingFallback message="Loading activity logs..." />}>
                                <UserActivityLogs />
                              </Suspense>
                            } />
                            <Route path="staff/sessions" element={
                              <Suspense fallback={<LoadingFallback message="Loading login sessions..." />}>
                                <LoginSessions />
                              </Suspense>
                            } />
                            <Route path="vendors" element={
                              <Suspense fallback={<LoadingFallback message="Loading vendors..." />}>
                                <AdminVendorManagement />
                              </Suspense>
                            } />
                            <Route path="vendors/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading vendor details..." />}>
                                <AdminVendorDetailsPage />
                              </Suspense>
                            } />
                            <Route path="analytics" element={
                              <Suspense fallback={<LoadingFallback message="Loading analytics..." />}>
                                <Analytics />
                              </Suspense>
                            } />
                            <Route path="search-analytics" element={
                              <Suspense fallback={<LoadingFallback message="Loading search analytics..." />}>
                                <SearchAnalyticsPage />
                              </Suspense>
                            } />
                            <Route path="promocodes" element={
                              <Suspense fallback={<LoadingFallback message="Loading promo codes..." />}>
                                <PromoCodes />
                              </Suspense>
                            } />
                            <Route path="offers" element={
                              <Suspense fallback={<LoadingFallback message="Loading offers..." />}>
                                <OffersManager />
                              </Suspense>
                            } />
                            <Route path="holidays" element={
                              <Suspense fallback={<LoadingFallback message="Loading holidays..." />}>
                                <HolidayManagement />
                              </Suspense>
                            } />
                            <Route path="addons" element={
                              <Suspense fallback={<LoadingFallback message="Loading addons..." />}>
                                <AdminAddonPage />
                              </Suspense>
                            } />
                            <Route path="addons/new" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <AddonFormPage />
                              </Suspense>
                            } />
                            <Route path="addons/edit/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                <AddonFormPage />
                              </Suspense>
                            } />
                            <Route path="settings" element={
                              <Suspense fallback={<LoadingFallback message="Loading settings..." />}>
                                <AdminSettingsPage />
                              </Suspense>
                            } />
                            <Route path="database-migration" element={
                              <Suspense fallback={<LoadingFallback message="Loading database migration module..." />}>
                                <DatabaseMigrationPage />
                              </Suspense>
                            } />
                            <Route path="faqs" element={
                              <Suspense fallback={<LoadingFallback message="Loading FAQ management..." />}>
                                <AdminFaqManagement />
                              </Suspense>
                            } />
                            <Route path="seo" element={
                              <Suspense fallback={<LoadingFallback message="Loading SEO management center..." />}>
                                <AdminSeoManagement />
                              </Suspense>
                            } />
                            <Route path="products/seo" element={
                              <Suspense fallback={<LoadingFallback message="Loading SEO management center..." />}>
                                <AdminSeoManagement />
                              </Suspense>
                            } />
                            <Route path="notifications/fcm" element={
                              <Suspense fallback={<LoadingFallback message="Loading FCM notifications..." />}>
                                <FCMNotificationTestPage />
                              </Suspense>
                            } />
                            <Route path="fcm-notifications" element={
                              <Suspense fallback={<LoadingFallback message="Loading FCM notifications..." />}>
                                <FCMNotificationTestPage />
                              </Suspense>
                            } />
                            <Route path="delivery-partners" element={
                              <Suspense fallback={<LoadingFallback message="Loading delivery partners..." />}>
                                <DeliveryPartners />
                              </Suspense>
                            } />
                            <Route path="active-deliveries" element={
                              <Suspense fallback={<LoadingFallback message="Loading active deliveries..." />}>
                                <ActiveDeliveries />
                              </Suspense>
                            } />
                            <Route path="delivery-analytics" element={
                              <Suspense fallback={<LoadingFallback message="Loading delivery analytics..." />}>
                                <DeliveryAnalytics />
                              </Suspense>
                            } />
                            <Route path="partner-earnings" element={
                              <Suspense fallback={<LoadingFallback message="Loading partner earnings..." />}>
                                <PartnerEarnings />
                              </Suspense>
                            } />
                            <Route path="delivery-zones" element={
                              <Suspense fallback={<LoadingFallback message="Loading delivery zones..." />}>
                                <DeliveryZones />
                              </Suspense>
                            } />
                            <Route path="delivery-settings" element={
                              <Suspense fallback={<LoadingFallback message="Loading delivery settings..." />}>
                                <DeliverySettingsPage />
                              </Suspense>
                            } />
                            <Route path="assignment-rules" element={
                              <Suspense fallback={<LoadingFallback message="Loading assignment rules..." />}>
                                <AssignmentRules />
                              </Suspense>
                            } />
                            <Route path="valentine" element={
                              <Suspense fallback={<LoadingFallback message="Loading Valentine\'s management..." />}>
                                <ValentineManagement />
                              </Suspense>
                            } />
                            <Route path="valentine/analytics" element={
                              <Suspense fallback={<LoadingFallback message="Loading Valentine\'s analytics..." />}>
                                <ValentineAnalyticsDashboard />
                              </Suspense>
                            } />
                            <Route path="seasonal-campaigns" element={
                              <Suspense fallback={<LoadingFallback message="Loading seasonal campaigns..." />}>
                                <SeasonalCampaigns />
                              </Suspense>
                            } />
                            <Route path="seasonal-campaigns/edit/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading campaign form..." />}>
                                <SeasonalCampaignForm />
                              </Suspense>
                            } />
                            <Route path="/admin/orders/:orderId" element={
                              <Suspense fallback={<LoadingFallback message="Loading order details..." />}>
                                <OrderDetailsPage />
                              </Suspense>
                            } />
                          </Route>

                          {/* Marketing Intelligence Panel Routes - Protected and Lazy Loaded */}
                          <Route path="/marketing" element={
                            <ProtectedRoute requiredRole="marketing">
                              <Suspense fallback={<LoadingFallback message="Loading Marketing Intelligence Suite..." />}>
                                <MarketingLayout />
                              </Suspense>
                            </ProtectedRoute>
                          }>
                            <Route index element={
                              <Suspense fallback={<LoadingFallback message="Loading executive dashboard..." />}>
                                <MarketingDashboard />
                              </Suspense>
                            } />
                            <Route path="customers" element={
                              <Suspense fallback={<LoadingFallback message="Loading customer intelligence..." />}>
                                <CustomerIntelligencePage />
                              </Suspense>
                            } />
                            <Route path="live-visitors" element={
                              <Suspense fallback={<LoadingFallback message="Loading live monitor..." />}>
                                <LiveVisitorsPage />
                              </Suspense>
                            } />
                            <Route path="journeys" element={
                              <Suspense fallback={<LoadingFallback message="Loading customer journeys..." />}>
                                <CustomerJourneysPage />
                              </Suspense>
                            } />
                            <Route path="funnel" element={
                              <Suspense fallback={<LoadingFallback message="Loading conversion funnel..." />}>
                                <ConversionFunnelPage />
                              </Suspense>
                            } />
                            <Route path="products" element={
                              <Suspense fallback={<LoadingFallback message="Loading product analytics..." />}>
                                <ProductAnalyticsPage />
                              </Suspense>
                            } />
                            <Route path="search" element={
                              <Suspense fallback={<LoadingFallback message="Loading search intelligence..." />}>
                                <SearchIntelligencePage />
                              </Suspense>
                            } />
                            <Route path="cart-intelligence" element={
                              <Suspense fallback={<LoadingFallback message="Loading cart intelligence..." />}>
                                <CartIntelligencePage />
                              </Suspense>
                            } />
                            <Route path="campaigns" element={
                              <Suspense fallback={<LoadingFallback message="Loading campaign attribution..." />}>
                                <CampaignAnalyticsPage />
                              </Suspense>
                            } />
                            <Route path="segments" element={
                              <Suspense fallback={<LoadingFallback message="Loading audience segments..." />}>
                                <AudienceSegmentsPage />
                              </Suspense>
                            } />
                            <Route path="attribution" element={
                              <Suspense fallback={<LoadingFallback message="Loading attribution modeling..." />}>
                                <AttributionPage />
                              </Suspense>
                            } />
                            <Route path="cohorts" element={
                              <Suspense fallback={<LoadingFallback message="Loading cohort analysis..." />}>
                                <CohortRetentionPage />
                              </Suspense>
                            } />
                            <Route path="retention" element={
                              <Suspense fallback={<LoadingFallback message="Loading retention metrics..." />}>
                                <CohortRetentionPage />
                              </Suspense>
                            } />
                            <Route path="events" element={
                              <Suspense fallback={<LoadingFallback message="Loading telemetry stream..." />}>
                                <MarketingEventsFeedPage />
                              </Suspense>
                            } />
                            <Route path="opportunities" element={
                              <Suspense fallback={<LoadingFallback message="Loading opportunities..." />}>
                                <MarketingOpportunitiesPage />
                              </Suspense>
                            } />
                            <Route path="reports" element={
                              <ProtectedRoute requiredRole="marketing_head">
                                <Suspense fallback={<LoadingFallback message="Loading reports..." />}>
                                  <MarketingReportsPage />
                                </Suspense>
                              </ProtectedRoute>
                            } />
                            <Route path="settings" element={
                              <ProtectedRoute requiredRole="marketing_head">
                                <Suspense fallback={<LoadingFallback message="Loading marketing settings..." />}>
                                  <MarketingSettingsPage />
                                </Suspense>
                              </ProtectedRoute>
                            } />
                          </Route>

                          {/* Vendor Panel Routes - Protected and Lazy Loaded */}
                          <Route path="/vendor" element={
                            <Suspense fallback={<LoadingFallback message="Loading vendor panel..." />}>
                              <VendorProtectedRoute />
                            </Suspense>
                          }>
                            <Route element={
                              <Suspense fallback={<LoadingFallback message="Loading vendor layout..." />}>
                                <VendorLayout />
                              </Suspense>
                            }>
                              <Route index element={<Navigate to="/vendor/dashboard" replace />} />
                              <Route path="dashboard" element={
                                <Suspense fallback={<LoadingFallback message="Loading dashboard..." />}>
                                  <VendorDashboard />
                                </Suspense>
                              } />
                              <Route path="products" element={
                                <Suspense fallback={<LoadingFallback message="Loading products..." />}>
                                  <VendorProducts />
                                </Suspense>
                              } />
                              <Route path="products/new" element={
                                <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                  <ProductForm />
                                </Suspense>
                              } />
                              <Route path="products/edit/:id" element={
                                <Suspense fallback={<LoadingFallback message="Loading form..." />}>
                                  <ProductForm />
                                </Suspense>
                              } />
                              <Route path="orders" element={
                                <Suspense fallback={<LoadingFallback message="Loading orders..." />}>
                                  <VendorOrders />
                                </Suspense>
                              } />
                              <Route path="orders/:orderId" element={
                                <Suspense fallback={<LoadingFallback message="Loading order details..." />}>
                                  <OrderDetailsPage />
                                </Suspense>
                              } />
                              <Route path="analytics" element={
                                <Suspense fallback={<LoadingFallback message="Loading analytics..." />}>
                                  <VendorAnalytics />
                                </Suspense>
                              } />
                              <Route path="profile" element={
                                <Suspense fallback={<LoadingFallback message="Loading profile..." />}>
                                  <VendorProfile />
                                </Suspense>
                              } />
                              <Route path="payouts" element={
                                <Suspense fallback={<LoadingFallback message="Loading payouts..." />}>
                                  <VendorPayouts />
                                </Suspense>
                              } />
                              <Route path="delivery-partners" element={
                               <Suspense fallback={<LoadingFallback message="Loading delivery partners..." />}>
                                 <DeliveryPartners />
                               </Suspense>
                             } />
                             <Route path="active-deliveries" element={
                               <Suspense fallback={<LoadingFallback message="Loading active deliveries..." />}>
                                 <ActiveDeliveries />
                               </Suspense>
                             } />
                             <Route path="delivery-analytics" element={
                               <Suspense fallback={<LoadingFallback message="Loading analytics..." />}>
                                 <DeliveryAnalytics />
                               </Suspense>
                             } />
                             <Route path="partner-earnings" element={
                               <Suspense fallback={<LoadingFallback message="Loading partner earnings..." />}>
                                 <PartnerEarnings />
                               </Suspense>
                             } />
                             <Route path="delivery-zones" element={
                               <Suspense fallback={<LoadingFallback message="Loading delivery zones..." />}>
                                 <DeliveryZones />
                               </Suspense>
                             } />
                             <Route path="delivery-settings" element={
                               <Suspense fallback={<LoadingFallback message="Loading delivery settings..." />}>
                                 <DeliverySettingsPage />
                               </Suspense>
                             } />
                             <Route path="assignment-rules" element={
                               <Suspense fallback={<LoadingFallback message="Loading assignment rules..." />}>
                                 <AssignmentRules />
                               </Suspense>
                             } />
                             <Route path="settings" element={
                                <Suspense fallback={<LoadingFallback message="Loading settings..." />}>
                                  <VendorSettings />
                                </Suspense>
                              } />
                            </Route>
                          </Route>
                          <Route path="/vendor/register" element={
                            <Suspense fallback={<LoadingFallback message="Loading registration..." />}>
                              <VendorRegistration />
                            </Suspense>
                          } />

                          {/* Main Layout Routes */}
                          <Route element={<MainLayout />}>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/shop" element={<ShopPage />} />
                            <Route path="/cakes" element={<CakesCategoryPage />} />
                            <Route path="/shop/cakes" element={<Navigate to="/cakes" replace />} />
                            <Route path="/combos" element={<CombosCategoryPage />} />
                            <Route path="/shop/combos" element={<Navigate to="/combos" replace />} />
                            <Route path="/shop/plants" element={<Navigate to="/plants" replace />} />
                            <Route path="/shop/:category" element={<ShopPage />} />
                            <Route path="/product/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading product..." />}>
                                <ProductPage />
                              </Suspense>
                            } />
                            <Route path="/products/:productId" element={
                              <Suspense fallback={<LoadingFallback message="Loading product..." />}>
                                <ProductPage />
                              </Suspense>
                            } />
                            <Route path="/products/:productId/reviews" element={
                              <Suspense fallback={<LoadingFallback message="Loading reviews..." />}>
                                <ProductReviewsPage />
                              </Suspense>
                            } />
                            <Route path="/products/:productId/reviews/:slug" element={
                              <Suspense fallback={<LoadingFallback message="Loading reviews..." />}>
                                <ProductReviewsPage />
                              </Suspense>
                            } />
                            <Route path="/cart" element={
                              <Suspense fallback={<LoadingFallback message="Loading cart..." />}>
                                <CartPage />
                              </Suspense>
                            } />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/wishlist" element={
                              <Suspense fallback={<LoadingFallback message="Loading wishlist..." />}>
                                <WishlistPage />
                              </Suspense>
                            } />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/faq" element={
                              <Suspense fallback={<LoadingFallback message="Loading FAQ..." />}>
                                <FaqPage />
                              </Suspense>
                            } />
                            <Route path="/faqs" element={<Navigate to="/faq" replace />} />

                            {/* Human-friendly Interactive Sitemap UI Routes */}
                            <Route path="/sitemap" element={
                              <Suspense fallback={<LoadingFallback message="Loading Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/site-map" element={
                              <Suspense fallback={<LoadingFallback message="Loading Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap/:section" element={
                              <Suspense fallback={<LoadingFallback message="Loading Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-pages.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Pages Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-static.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Pages Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-categories.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Categories Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-products.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Products Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-occasions.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Occasions Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/sitemap-blog.xml" element={
                              <Suspense fallback={<LoadingFallback message="Loading Blog Sitemap..." />}>
                                <SitemapViewerPage />
                              </Suspense>
                            } />
                            <Route path="/blog" element={
                              <Suspense fallback={<LoadingFallback message="Loading Flower & Gifting Blog..." />}>
                                <BlogPage />
                              </Suspense>
                            } />
                            <Route path="/blog/:slug" element={
                              <Suspense fallback={<LoadingFallback message="Loading Floral Guide..." />}>
                                <BlogPostPage />
                              </Suspense>
                            } />
                            <Route path="/flower-delivery-hyderabad" element={<HyderabadDeliveryPage />} />
                            <Route path="/flower-delivery-secunderabad" element={<SecunderabadDeliveryPage />} />
                            <Route path="/flower-delivery-hyderabad/secunderabad" element={<Navigate to="/flower-delivery-secunderabad" replace />} />
                            <Route path="/flower-delivery-hitec-city" element={<Navigate to="/flower-delivery-hitech-city" replace />} />
                            <Route path="/cake-delivery-hyderabad" element={<LocalCakeDeliveryPage citySlug="hyderabad" />} />
                            <Route path="/cake-delivery-secunderabad" element={<LocalCakeDeliveryPage citySlug="secunderabad" />} />
                            <Route path="/local/cake-delivery-hitech-city" element={<Navigate to="/local/cake-delivery-hitec-city" replace />} />
                            {HYDERABAD_LOCATIONS.map((loc) => (
                              <Route
                                key={loc.slug}
                                path={loc.route}
                                element={<LocalDeliveryAreaPage areaSlug={loc.slug} />}
                              />
                            ))}
                            {HYDERABAD_LOCATIONS.map((loc) => (
                              <Route
                                key={`local-redirect-${loc.slug}`}
                                path={`/local${loc.route}`}
                                element={<Navigate to={loc.route} replace />}
                              />
                            ))}
                            <Route path="/local/flower-delivery-hitec-city" element={<Navigate to="/flower-delivery-hitech-city" replace />} />
                            {HYDERABAD_CAKE_LOCATIONS.map((loc) => (
                              <Route
                                key={`cake-${loc.slug}`}
                                path={loc.route}
                                element={<LocalCakeDeliveryPage areaSlug={loc.slug} />}
                              />
                            ))}
                            <Route path="/budget-friendly" element={<Navigate to="/shop/budget-friendly" replace />} />
                            <Route
                              path="/plants"
                              element={
                                <Suspense fallback={<LoadingFallback message="Loading Plants Collection..." />}>
                                  <PlantsCollectionPage />
                                </Suspense>
                              }
                            />
                            <Route path="/cake-flower-combos" element={<Navigate to="/combos" replace />} />
                            <Route path="/cakes/cake-flower-combos" element={<Navigate to="/combos" replace />} />
                            <Route path="/shop/bouquets" element={<Navigate to="/bouquets" replace />} />
                            <Route path="/category/bouquets" element={<Navigate to="/bouquets" replace />} />
                            <Route path="/romance" element={<Navigate to="/occasions/romance" replace />} />
                            <Route path="/occasions/love" element={<Navigate to="/occasions/romance" replace />} />
                            <Route path="/occasions/romantic" element={<Navigate to="/occasions/romance" replace />} />
                            <Route path="/flower-delivery" element={<Navigate to="/flower-delivery-hyderabad" replace />} />
                            <Route path="/same-day-flower-delivery" element={<Navigate to="/flower-delivery-hyderabad" replace />} />
                            <Route path="/flower-bouquets" element={<Navigate to="/bouquets" replace />} />
                            <Route path="/lily-bouquets" element={<Navigate to="/lilies" replace />} />
                            <Route path="/orchid-flowers" element={<Navigate to="/orchids" replace />} />
                            <Route path="/red-roses" element={<Navigate to="/roses" replace />} />
                            <Route path="/tulips" element={<Navigate to="/bouquets" replace />} />
                            <Route path="/shop/tulips" element={<Navigate to="/bouquets" replace />} />
                            <Route path="/fruit-baskets" element={<NotFound />} />
                            <Route path="/shop/fruit-baskets" element={<NotFound />} />
                            {/* Valentine Special Pages */}
                            <Route path="/valentine-special" element={
                              <Suspense fallback={<LoadingFallback message="Loading Valentine\'s experience..." />}>
                                <ValentineSpecialPage />
                              </Suspense>
                            } />
                            <Route path="/valentine-shop" element={
                              <Suspense fallback={<LoadingFallback message="Loading Valentine shop..." />}>
                                <ValentineShopPage />
                              </Suspense>
                            } />
                            <Route path="/valentine-product/:id" element={
                              <Suspense fallback={<LoadingFallback message="Loading product..." />}>
                                <ValentineProductDetailsPage />
                              </Suspense>
                            } />
                            <Route path="/valentine-product/:id/:slug" element={
                              <Suspense fallback={<LoadingFallback message="Loading product..." />}>
                                <ValentineProductDetailsPage />
                              </Suspense>
                            } />

                            <Route path="/occasions" element={<OccasionProductsPage />} />
                            <Route path="/occasions/:slug" element={<OccasionProductsPage />} />
                            <Route path="/:slug" element={<CustomPageOrOccasionRoute />} />
                            <Route path="/:parentCategory/:categorySlug" element={
                              <Suspense fallback={<LoadingFallback message="Loading category..." />}>
                                <CategoryResolver />
                              </Suspense>
                            } />
                            <Route path="*" element={<CustomStaticPage />} />
                          </Route>

                          <Route path="*" element={<CustomStaticPage />} />
                        </Routes>
                      </Suspense>
                      <DynamicSeoOverride />
                      <MobileBottomNav />
                      <WhatsAppWidget />
                      <PendingReviewGate />
                    </BrowserRouter>
                  </TooltipProvider>
                </NotificationProvider>
                </SeasonalCampaignProvider>
                </ValentineProvider>
              </SettingsProvider>
            </CurrencyProvider>
          </AuthProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
};

export default App;
