import React from "react";
import { Star, ArrowRight } from "lucide-react";

const HeroSection = ({ onShop }) => (
  <section className="relative bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 text-white">
    <div className="absolute inset-0 bg-black opacity-20"></div>
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
            Discover Your
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-400">
              Perfect Scent
            </span>
          </h1>
          <p className="text-xl text-purple-100 mb-8 leading-relaxed">
            Explore our curated collection of premium fragrances from the world's finest brands.
            Find the scent that defines your unique style and personality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={onShop}
              className="inline-flex items-center px-8 py-4 bg-white text-purple-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors shadow-lg"
            >
              Shop Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <button className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-purple-900 transition-colors">
              Learn More
            </button>
          </div>
        </div>
        <div className="relative">
          <div className="w-full h-96 rounded-lg overflow-hidden shadow-2xl">
            <img
              src="https://images.pexels.com/photos/965985/pexels-photo-965985.jpeg"
              alt="Luxury Perfume"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center shadow-xl">
            <Star className="w-12 h-12 text-yellow-800 fill-current" />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default HeroSection;
