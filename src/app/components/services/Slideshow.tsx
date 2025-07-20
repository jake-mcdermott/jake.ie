import { useState } from 'react';

export default function Slideshow() {
  const images = [
    '/examples/martial-arts-gym-insta/insta1.jpg',
    '/examples/martial-arts-gym-insta/insta4.jpg',
    '/examples/martial-arts-gym-insta/insta5.jpg',
    '/examples/martial-arts-gym-insta/insta6.jpg'
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length
    );
  };

  return (
    <section className="w-full max-w-2xl mx-auto px-4">
      <div className="relative rounded-lg overflow-hidden shadow-lg">
        {/* Image */}
        <img
          src={images[currentIndex]}
          alt={`Gym photo ${currentIndex + 1}`}
          className="w-full h-[250px] sm:h-[400px] object-cover transition duration-300"
        />

        {/* Prev/Next Buttons */}
        <button
          onClick={prevImage}
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/70 text-white p-3 sm:p-4 rounded-full shadow-md hover:bg-black/90 transition"
        >
          &#60;
        </button>
        <button
          onClick={nextImage}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/70 text-white p-3 sm:p-4 rounded-full shadow-md hover:bg-black/90 transition"
        >
          &#62;
        </button>

        {/* Image Counter */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs sm:text-sm px-3 py-1 rounded-full shadow">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </section>
  );
}
