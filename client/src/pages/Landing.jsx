import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Package, Cpu, Book, Camera, Wrench, Calculator, PenTool, Zap, Star, ArrowRight, CheckCircle, TrendingDown, Clock, Shield } from 'lucide-react';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const categoryIcons = { Cpu, Book, Camera, Wrench, Calculator, PenTool, Zap, Package };

export default function Landing() {
  const [q, setQ] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getProducts({ limit: 6, sortBy: 'newest' })
      .then(({ data }) => setFeaturedProducts(data.products || []))
      .catch(() => {})
      .finally(() => setLoadingProducts(false));

    getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/browse?q=${encodeURIComponent(q.trim())}`);
    else navigate('/browse');
  };

  const howItWorks = [
    { step: '01', title: 'List Your Equipment', desc: 'Post your college gear with photos, price, and availability. Reach hundreds of students instantly.' },
    { step: '02', title: 'Connect & Book', desc: 'Students browse, request, and book. You approve and arrange campus pickup — no shipping needed.' },
    { step: '03', title: 'Earn or Save', desc: 'Owners earn passive income from unused gear. Renters save big vs buying new equipment.' },
  ];

  const benefits = [
    { icon: TrendingDown, title: 'Save up to 80%', desc: 'Renting costs a fraction of buying. Stop overspending on semester-long equipment.' },
    { icon: Clock, title: 'Semester-based Rentals', desc: 'Rent exactly as long as you need — a week, a month, or the whole semester.' },
    { icon: Shield, title: 'Trusted Community', desc: 'Student-verified listings and transparent review system for a safe campus exchange.' },
    { icon: CheckCircle, title: 'Campus Pickup', desc: 'Simple, fast handover on campus. No courier delays, no shipping fees.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 text-white py-20">
        <div className="page-container text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 text-white text-sm px-4 py-1.5 rounded-full mb-6 font-medium">
            <Star className="h-4 w-4 fill-yellow-300 text-yellow-300" /> Student-to-Student Marketplace
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5 leading-tight">
            Rent Smart.<br />Buy Better.<br />
            <span className="text-accent-300">Share Campus Resources.</span>
          </h1>
          <p className="text-primary-100 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            The trusted marketplace for college students to rent, buy, and sell equipment. Save money, reduce waste, build community.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8">
            <div className="flex bg-white rounded-xl overflow-hidden shadow-xl">
              <div className="flex items-center pl-4 text-gray-400">
                <Search className="h-5 w-5" />
              </div>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search calculators, laptops, Arduino kits..."
                className="flex-1 px-3 py-3.5 text-gray-800 focus:outline-none text-sm"
              />
              <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6 font-semibold text-sm transition-colors">
                Search
              </button>
            </div>
          </form>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/browse?listingType=RENT" className="btn-primary bg-white text-primary-700 hover:bg-primary-50 text-base px-6 py-3">
              <Package className="h-5 w-5" /> Browse Rentals
            </Link>
            <Link to="/browse?listingType=SALE" className="btn-secondary border-white text-white hover:bg-white/10 text-base px-6 py-3">
              Shop & Buy <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="page-container">
          <h2 className="section-heading text-center mb-2">Browse by Category</h2>
          <p className="text-gray-500 text-center mb-10">Find equipment for every engineering discipline</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.slice(0, 12).map((cat) => (
              <Link
                key={cat._id}
                to={`/browse?category=${cat._id}`}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group"
              >
                <div className="bg-primary-100 text-primary-600 p-3 rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors">
                  <Package className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-gray-700 text-center leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50">
        <div className="page-container">
          <h2 className="section-heading text-center mb-2">How CampusGear Works</h2>
          <p className="text-gray-500 text-center mb-12">Simple, transparent, campus-friendly</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary-600 text-white text-xl font-bold flex items-center justify-center mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-heading">Recently Added</h2>
              <p className="text-gray-500 text-sm mt-1">Fresh listings from your campus community</p>
            </div>
            <Link to="/browse" className="btn-secondary text-sm">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loadingProducts ? (
            <LoadingSpinner className="py-16" />
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {featuredProducts.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No products yet. Be the first to list!</p>
              <Link to="/listings/add" className="btn-primary mt-4 inline-flex">List Equipment</Link>
            </div>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-primary-700 text-white">
        <div className="page-container">
          <h2 className="text-3xl font-bold text-center mb-2">Why Rent Instead of Buy?</h2>
          <p className="text-primary-200 text-center mb-12">Smart economics for every student's budget</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white/10 rounded-2xl p-6 hover:bg-white/20 transition-colors">
                <Icon className="h-8 w-8 text-accent-300 mb-4" />
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-primary-200 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="page-container text-center">
          <h2 className="section-heading mb-3">Ready to Start Saving?</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">Join thousands of students already sharing campus resources on CampusGear.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3">
              Get Started Free <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/browse" className="btn-secondary text-base px-8 py-3">Browse Equipment</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
