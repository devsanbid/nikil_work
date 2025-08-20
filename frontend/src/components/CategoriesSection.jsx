
import React from "react";
import { ArrowRight } from "lucide-react";

const CATEGORIES = [
  { name: 'For Her', category: 'women', image: 'https://images.pexels.com/photos/1029896/pexels-photo-1029896.jpeg', color: 'from-pink-500 to-purple-600' },
  { name: 'For Him', category: 'men', image: 'https://images.pexels.com/photos/965985/pexels-photo-965985.jpeg', color: 'from-blue-500 to-purple-600' },
  { name: 'Unisex', category: 'unisex', image: 'https://images.pexels.com/photos/1449792/pexels-photo-1449792.jpeg', color: 'from-green-500 to-teal-600' }
];

const CategoriesSection = ({ onCategory }) => (
  <section className="py-16 bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Shop by Category
        </h2>
        <p className="text-xl text-gray-600">
          Find the perfect fragrance for every occasion and personality
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.category}
            className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer"
            onClick={() => onCategory(cat.category)}
          >
            <div>
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className={`absolute inset-0 bg-gradient-to-t ${cat.color} opacity-60 group-hover:opacity-70 transition-opacity duration-300`}></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <h3 className="text-2xl font-bold mb-2">{cat.name}</h3>
                <button className="inline-flex items-center px-6 py-3 bg-white bg-opacity-20 backdrop-blur-sm rounded-lg hover:bg-opacity-30 transition-colors">
                  Explore Collection
                  <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default CategoriesSection;