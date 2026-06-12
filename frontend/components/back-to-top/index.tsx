"use client"
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ScrollToTopButton = () => {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith("/admin");
  const [isVisible, setIsVisible] = useState(false);


  const toggleVisibility = () => {
    if (window.scrollY > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <div className="fixed bottom-10 right-10 z-50">
      {!isAdminPage && (
        <Link
          href="https://wa.me/916381581134"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <Image
            src="/social-icons/whatsapp.svg"
            alt="WhatsApp"
            width={50}
            height={50}
            priority
          />
        </Link>
      )}
      {isVisible && (
        <>
          <button
            onClick={scrollToTop}
            className="flex items-center mt-3 justify-center px-4 py-2.5 bg-primary hover:bg-amber-200 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <svg
              className="w-5 height-5 "
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://w3.org"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
            </svg>
          </button>
        </>
      )}
    </div>
  );
};

export default ScrollToTopButton;
