// src/components/Footer.jsx
import React from "react";

const Footer = () => (
  <footer className="bg-purple-900 text-purple-100 py-8 mt-16">
    <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between">
      <div className="mb-4 md:mb-0 text-center md:text-left">
        <span className="font-bold text-lg tracking-wide">Perfumix</span>
        <span className="block mt-1 text-sm text-purple-200">&copy; {new Date().getFullYear()} All rights reserved.</span>
      </div>
      <div className="flex space-x-4">
        <a href="/terms" className="hover:underline text-purple-200 text-sm">Terms</a>
        <a href="/privacy" className="hover:underline text-purple-200 text-sm">Privacy</a>
        <a href="/contact" className="hover:underline text-purple-200 text-sm">Contact</a>
      </div>
    </div>
  </footer>
);

export default Footer;
