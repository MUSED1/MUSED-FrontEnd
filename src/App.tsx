// App.tsx
import { useEffect, useRef, lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams, useNavigationType } from 'react-router-dom'
import { AuthProvider } from './context'
// import { Header } from './components/Header'
// import { Hero } from './components/Hero'
// import { BrandStory } from './components/BrandStory'
import { AdminLikes } from './lean/AdminLikes';
// Google Analytics (via Tag Manager) loads only after the visitor clicks Accept
import { GoogleAnalytics } from './lean/GoogleAnalytics'
import { CookieBanner } from './lean/CookieBanner'
import { MusedLanding } from './components/MusedLanding'
// import { JoinWsb } from './components/JoinWsb.tsx'
// import { HowItWorks } from './components/HowItWorks.tsx'
// import { Footer } from './components/Footer'
import { LeanHome } from './lean/LeanHome'
import { LeanShop } from './lean/LeanShop'
import { LeanProduct } from './lean/LeanProduct'
import { LeanEvents } from './lean/LeanEvents'
import { LeanAbout } from './lean/LeanAbout'
import { LeanBrands } from './lean/LeanBrands'
import { LeanProfile } from './lean/LeanProfile'
import { LeanLegal } from './lean/LeanLegal'
import { LeanDinner } from './lean/LeanDinner'
import { LeanLabel } from './lean/LeanLabel'
import { LeanLabels } from './lean/LeanLabels'
// Lookbook phase: old customer account pages open "Your pieces" instead
import { LOOKBOOK } from './lean/saved'

// /shop became /wardrobe: send old links (and their filters) to the new address
function ShopRedirect() {
    const { handle } = useParams()
    const { search } = useLocation()
    return <Navigate to={`/wardrobe${handle ? `/${handle}` : ''}${search}`} replace />
}
// import { Collections } from './components/Collections'
const Diner = lazy(() => import('./components/Diner').then(m => ({ default: m.Diner })))
// const About = lazy(() => import('./components/About').then(m => ({ default: m.About })))
// Replaced by src/lean/LeanDinner.tsx
// const FirstDinner = lazy(() => import('./components/FirstDinner').then(m => ({ default: m.FirstDinner })))
const ClothingUploadForm = lazy(() => import('./components/ClothingUploadForm').then(m => ({ default: m.ClothingUploadForm })))
const AdminClothing = lazy(() => import('./components/AdminClothing').then(m => ({ default: m.AdminClothing })))
const DinnerCollectionTwo = lazy(() => import('./components/DinnerCollectionTwo').then(m => ({ default: m.DinnerCollectionTwo })))
const Confirmation = lazy(() => import('./components/Confirmation').then(m => ({ default: m.Confirmation })))
const SimpleImageUpload = lazy(() => import('./components/SimpleImageUpload').then(m => ({ default: m.SimpleImageUpload })))
// Replaced by src/lean/LeanDinner.tsx
// const SecondDinner = lazy(() => import('./components/SecondDinner').then(m => ({ default: m.SecondDinner })))
// const Events = lazy(() => import('./components/Events').then(m => ({ default: m.Events })))
const EventDetail = lazy(() => import('./components/EventDetail').then(m => ({ default: m.EventDetail })))
// import { Collection } from './components/Collection'
// import { ThePics } from './components/ThePics'
// import { FAQ } from './components/FAQ'
// import { Reachout } from './components/Reachout'
const LeanCheckout = lazy(() => import('./lean/LeanCheckout').then(m => ({ default: m.LeanCheckout })))
const Login = lazy(() => import('./components/Login').then(m => ({ default: m.Login })))
const Signup = lazy(() => import('./components/Signup').then(m => ({ default: m.Signup })))
const MyUploads = lazy(() => import('./components/MyUploads').then(m => ({ default: m.MyUploads })))
const MyPicks = lazy(() => import('./components/MyPicks').then(m => ({ default: m.MyPicks })))
const MyReservations = lazy(() => import('./components/MyReservations').then(m => ({ default: m.MyReservations })))
const MyOrders = lazy(() => import('./components/MyOrders').then(m => ({ default: m.MyOrders })))
const AccountSettings = lazy(() => import('./components/AccountSettings').then(m => ({ default: m.AccountSettings })))
// const Profile = lazy(() => import('./components/Profile').then(m => ({ default: m.Profile })))
const OAuthSuccess = lazy(() => import('./components/OAuthSuccess').then(m => ({ default: m.OAuthSuccess })))
// Replaced by the lean legal pages (src/lean/LeanLegal.tsx)
// const Terms = lazy(() => import('./components/Terms').then(m => ({ default: m.Terms })))
// const Privacy = lazy(() => import('./components/Privacy').then(m => ({ default: m.Privacy })))
// const WaitlistTerms = lazy(() => import('./components/WaitlistTerms').then(m => ({ default: m.WaitlistTerms })))
const CollectionsM = lazy(() => import('./components/CollectionsM').then(m => ({ default: m.CollectionsM })))
const CollectionsNY = lazy(() => import('./components/CollectionsNY').then(m => ({ default: m.CollectionsNY })))
const AdminReservations = lazy(() => import('./components/AdminReservations').then(m => ({ default: m.AdminReservations })))
// Replaced by src/lean/LeanDinner.tsx
// const ThirdDinner = lazy(() => import('./components/ThirdDinner').then(m => ({ default: m.ThirdDinner })))
const OAuthCallback = lazy(() => import('./components/OAuthCallback').then(m => ({ default: m.OAuthCallback })))
const SubmissionSuccess = lazy(() => import('./components/SubsmissionSuccess').then(m => ({ default: m.SubmissionSuccess })))
const AdminPickups = lazy(() => import('./components/AdminPickups.tsx').then(m => ({ default: m.AdminPickups })))
// Replaced by src/lean/LeanDinner.tsx
// const FourthDinner = lazy(() => import('./components/FourthDinner').then(m => ({ default: m.FourthDinner })))
const ForgotPassword = lazy(() => import('./components/ForgotPassword').then(m => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('./components/ForgotPassword').then(m => ({ default: m.ResetPassword })))
const CollectionsHK = lazy(() => import('./components/CollectionsHK').then(m => ({ default: m.CollectionsHK })))
// Replaced by src/lean/LeanDinner.tsx
// const FifthDinner = lazy(() => import('./components/FifthDinner').then(m => ({ default: m.FifthDinner })))
const WishlistHK = lazy(() => import('./components/WishlistHK').then(m => ({ default: m.WishlistHK })))
const StaffRedeem = lazy(() => import('./components/StaffRedeem').then(m => ({ default: m.StaffRedeem })))
const MyBrand = lazy(() => import('./components/MyBrand').then(m => ({ default: m.MyBrand })))
const AdminBrands = lazy(() => import('./components/AdminBrands').then(m => ({ default: m.AdminBrands })))
const SellerLogin = lazy(() => import('./components/SellerLogin.tsx').then(m => ({ default: m.SellerLogin })))
const SellerSignup = lazy(() => import('./components/SellerSignup.tsx').then(m => ({ default: m.SellerSignup })))
import { RequireSeller } from './components/RequireSeller';
const BrandDashboard = lazy(() => import('./components/BrandDashboard').then(m => ({ default: m.BrandDashboard })))
// Replaced by the lean shop (src/lean/LeanShop.tsx)
// const BrandsShop = lazy(() => import('./components/BrandsShop').then(m => ({ default: m.BrandsShop })))
const ShippingEstimate = lazy(() => import('./components/ShippingEstimate').then(m => ({ default: m.ShippingEstimate })))
const Feed = lazy(() => import('./components/Feed').then(m => ({ default: m.Feed })))
const Closet = lazy(() => import('./components/Closet').then(m => ({ default: m.Closet })))
const ClosetAddItem = lazy(() => import('./components/ClosetAddItem').then(m => ({ default: m.ClosetAddItem })))
const ClosetItemDetail = lazy(() => import('./components/ClosetItemDetail').then(m => ({ default: m.ClosetItemDetail })))
const ClosetOutfitDetail = lazy(() => import('./components/ClosetOutfitDetail').then(m => ({ default: m.ClosetOutfitDetail })))
const StyleCheck = lazy(() => import('./components/StyleCheck').then(m => ({ default: m.StyleCheck })))
// const PartnerWithUs = lazy(() => import('./components/PartnerWithUs').then(m => ({ default: m.PartnerWithUs })))
const Enquiries = lazy(() => import('./components/Enquiries').then(m => ({ default: m.Enquiries })))
const ShopifyTest = lazy(() => import('./components/ShopifyTest').then(m => ({ default: m.ShopifyTest })))
const ShopifyOrderConfirmation = lazy(() => import('./components/ShopifyOrderConfirmation').then(m => ({ default: m.ShopifyOrderConfirmation })));


function ScrollToTop() {
    const { pathname, key } = useLocation();
    const navType = useNavigationType();

    // Remember how far down each page was when you leave it
    useEffect(() => {
        const save = () => sessionStorage.setItem(`scroll:${key}`, String(window.scrollY));
        window.addEventListener('scroll', save, { passive: true });
        return () => window.removeEventListener('scroll', save);
    }, [key]);

    // Only a new page starts at the top: a change to the same page's address
    // (the wardrobe adding ?page=2 or a label filter) keeps you where you are
    const lastPath = useRef<string | null>(null);

    useEffect(() => {
        const samePage = lastPath.current === pathname;
        lastPath.current = pathname;
        if (samePage && navType !== 'POP') return;
        // The wardrobe puts you back where you were when you go Back to it
        if (navType === 'POP' && pathname === '/wardrobe') return;
        // Going Back elsewhere: return to the same spot on that page
        const saved = navType === 'POP' ? Number(sessionStorage.getItem(`scroll:${key}`)) : 0;
        if (saved > 0) {
            requestAnimationFrame(() => window.scrollTo(0, saved));
            return;
        }
        window.scrollTo(0, 0);
    }, [pathname, navType, key]);

    return null;
}

export function App() {
    return (
        <AuthProvider>
            <Router>
                <ScrollToTop />
                <GoogleAnalytics />
                <CookieBanner />
                <Suspense fallback={<div className="min-h-screen" />}>
                    <Routes>
                        <Route path="/" element={<LeanHome />} />
                        <Route path="/waitlist" element={<MusedLanding />} />
                        <Route path="/feed" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <Feed />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/events" element={<LeanEvents />} />
                        <Route path="/events/next" element={<EventDetail />} />
                        {/* <Route path="/collections" element={<Collections />} /> */}
                        <Route path="/diner" element={<Diner />} />
                        <Route path="/about" element={<LeanAbout />} />
                        <Route path="/profile" element={<LeanProfile />} />
                        <Route path="/labels" element={<LeanLabels />} />
                        <Route path="/labels/:slug" element={<LeanLabel />} />
                        <Route path="/first-dinner" element={<LeanDinner key="I" n="I" />} />
                        <Route path="/second-dinner" element={<LeanDinner key="II" n="II" />} />
                        <Route path="/upload" element={<ClothingUploadForm />} />
                        <Route path="/admin/clothing" element={<AdminClothing />} />
                        <Route path="/dinner-collection-two" element={<DinnerCollectionTwo />} />
                        <Route path="/confirmation" element={<Confirmation />} />
                        <Route path="/upload-images" element={<SimpleImageUpload />} />
                        {/* <Route path="/collection" element={<Collection />} /> */}
                        {/* <Route path="/the-pics" element={<ThePics />} /> */}
                        {/* <Route path="/faq" element={<FAQ />} /> */}
                        {/* <Route path="/reachout" element={<Reachout />} /> */}
                        <Route path="/closet" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <Closet />} />
                        <Route path="/closet/add" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <ClosetAddItem />} />
                        <Route path="/closet/outfit/:outfitId" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <ClosetOutfitDetail />} />
                        <Route path="/closet/:id" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <ClosetItemDetail />} />
                        <Route path="/style-check" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <StyleCheck />} />
                        <Route path="/my-uploads" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <MyUploads />} />
                        <Route path="/my-picks" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <MyPicks />} />
                        <Route path="/my-reservations" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <MyReservations />} />
                        <Route path="/my-orders" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <MyOrders />} />
                        <Route path="/settings" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <AccountSettings />} />
                        {/* Replaced by the lean profile (src/lean/LeanProfile.tsx) */}
                        {/* <Route path="/profile" element={<Profile />} /> */}
                        <Route path="/oauth-success" element={<OAuthSuccess />} />
                        {/* Legal Pages */}
                        <Route path="/terms" element={<LeanLegal page="terms" />} />
                        <Route path="/privacy" element={<LeanLegal page="privacy" />} />
                        <Route path="/shipping-returns" element={<LeanLegal page="shipping" />} />
                        <Route path="/cookies" element={<LeanLegal page="privacy" />} />
                        <Route path="/waitlist-terms" element={<LeanLegal page="waitlist" />} />
                        <Route path="/collections-m" element={<CollectionsM />} />
                        <Route path="/admin/reservations" element={<AdminReservations />} />
                        <Route path="/collections-ny" element={<CollectionsNY />} />

                        <Route path="/third-dinner" element={<LeanDinner key="III" n="III" />} />
                        <Route path="/oauth/callback" element={<OAuthCallback />} />
                        <Route path="/submission-success" element={<SubmissionSuccess />} />
                        <Route path="/admin/pickups" element={<AdminPickups />} />
                        <Route path="/fourth-dinner" element={<LeanDinner key="IV" n="IV" />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/collections-hk" element={<CollectionsHK />} />
                        <Route path="/fifth-dinner" element={<LeanDinner key="V" n="V" />} />
                        <Route path="/sixth-dinner" element={<LeanDinner key="VI" n="VI" />} />
                        <Route path="/wishlist" element={LOOKBOOK ? <Navigate to="/profile" replace /> : <WishlistHK />} />
                        <Route path="/staff/redeem" element={<StaffRedeem />} />
                        <Route path="/admin/brands" element={<AdminBrands />} />
                        <Route path="/partner-with-us" element={<LeanBrands />} />
                        <Route path="/enquiries" element={<Enquiries />} />
                        <Route path="/seller/login" element={<SellerLogin />} />
                        <Route path="/seller/signup" element={<SellerSignup />} />
                        <Route path="/brand" element={<RequireSeller><MyBrand /></RequireSeller>} />
                        <Route path="/brand/dashboard" element={<RequireSeller><BrandDashboard /></RequireSeller>} />
                        <Route path="/wardrobe" element={<LeanShop />} />
                        <Route path="/wardrobe/:handle" element={<LeanProduct />} />
                        {/* Old shop links still work */}
                        <Route path="/shop" element={<ShopRedirect />} />
                        <Route path="/shop/:handle" element={<ShopRedirect />} />
                        <Route path="/shipping-estimate" element={<ShippingEstimate />} />
                        {/* Opens with sales (LOOKBOOK in lean/saved.ts) */}
                        <Route path="/checkout" element={LOOKBOOK ? <Navigate to="/wardrobe" replace /> : <LeanCheckout />} />
                        <Route path="/shopify-test" element={<ShopifyTest />} />
                        <Route path="/order-confirmation/:ref" element={<ShopifyOrderConfirmation />} />
                        <Route path="/admin/likes" element={<AdminLikes />} />
                    </Routes>
                </Suspense>
            </Router>
        </AuthProvider>
    )
}