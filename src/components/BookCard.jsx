import React from "react";

export default function BookCard({ book }) {
  const cover = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
    : "https://via.placeholder.com/200x300?text=No+Cover";

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition transform hover:-translate-y-1">
      <img
        src={cover}
        alt={book.title}
        className="w-full h-64 object-cover rounded-t-lg"
      />
      <div className="p-4">
        <h3 className="font-bold text-lg mb-1">{book.title}</h3>
        {book.author_name && (
          <p className="text-gray-700 mb-1">{book.author_name.join(", ")}</p>
        )}
        {book.first_publish_year && (
          <p className="text-gray-500 text-sm">
            First Published: {book.first_publish_year}
          </p>
        )}
      </div>
    </div>
  );
}
