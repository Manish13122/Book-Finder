import React, { useState, useEffect } from "react";
import BookCard from "./components/BookCard";

export default function App() {
  const [query, setQuery] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- Author suggestions ---
  const [authorSuggestions, setAuthorSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // --- Fetch starter books on load ---
  useEffect(() => {
    async function fetchInitialBooks() {
      setLoading(true);
      try {
        const res = await fetch("https://openlibrary.org/search.json?q=the");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setBooks((data.docs || []).slice(0, 20)); // first 20 books
      } catch (err) {
        setError("Failed to load initial books");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchInitialBooks();
  }, []);

  // --- Author suggestions ---
  useEffect(() => {
    const controller = new AbortController();
    async function fetchAuthors() {
      if (!author || author.length < 2) {
        setAuthorSuggestions([]);
        return;
      }
      try {
        const res = await fetch(
          `https://openlibrary.org/search/authors.json?q=${encodeURIComponent(
            author
          )}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (data?.docs) setAuthorSuggestions(data.docs.slice(0, 5));
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      }
    }
    const debounce = setTimeout(fetchAuthors, 400);
    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [author]);

  // --- Search books ---
  async function searchBooks(e) {
    e.preventDefault();
    if (!query && !author && !subject) return;

    setLoading(true);
    setError(null);
    try {
      let url = `https://openlibrary.org/search.json?`;
      if (query) url += `title=${encodeURIComponent(query)}&`;
      if (author) url += `author=${encodeURIComponent(author)}&`;
      if (subject) url += `subject=${encodeURIComponent(subject)}&`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      let docs = data.docs || [];

      // filter by year range
      if (yearFrom)
        docs = docs.filter(
          (d) => d.first_publish_year && d.first_publish_year >= parseInt(yearFrom)
        );
      if (yearTo)
        docs = docs.filter(
          (d) => d.first_publish_year && d.first_publish_year <= parseInt(yearTo)
        );

      setBooks(docs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200">
      <header className="bg-gradient-to-r from-gray-600 via-gray-700 to-blue-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-center items-center">
          <h1 className="text-2xl font-bold">📚 Book Finder</h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Search Form */}
        <form
          onSubmit={searchBooks}
          className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 mb-6 bg-white p-4 rounded-lg shadow"
        >
          {/* Title */}
          <input
            type="text"
            className="rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-purple-400 focus:outline-none"
            placeholder="Title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          {/* Author */}
          <div className="relative">
            <input
              type="text"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-purple-400 focus:outline-none"
              placeholder="Author..."
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onFocus={() => setShowSuggestions(true)}
            />
            {showSuggestions && authorSuggestions.length > 0 && (
              <ul className="absolute left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto z-10">
                {authorSuggestions.map((a, idx) => (
                  <li
                    key={idx}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setAuthor(a.name);
                      setShowSuggestions(false);
                    }}
                  >
                    {a.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Subject */}
          <input
            type="text"
            className="rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-purple-400 focus:outline-none"
            placeholder="Subject..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          {/* Year Range */}
          <div className="flex gap-2">
            <input
              type="number"
              className="w-1/2 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:outline-none"
              placeholder="Year From"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
            />
            <input
              type="number"
              className="w-1/2 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:outline-none"
              placeholder="Year To"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg px-6 py-2 transition col-span-full"
          >
            Search
          </button>
        </form>

        {/* Results */}
        {loading && <div className="text-center text-lg">Loading...</div>}
        {error && <div className="text-center text-red-600">{error}</div>}

        {!loading && !error && books.length > 0 && (
          <>
            <h2 className="text-xl font-semibold mb-4">
              {query || author || subject || yearFrom || yearTo
                ? "Search Results"
                : "Popular Books"}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {books.map((b, idx) => (
                <BookCard key={idx} book={b} />
              ))}
            </div>
          </>
        )}

        {!loading && !error && books.length === 0 && (
          <div className="text-center text-gray-500 text-lg mt-8">
            No books found.
          </div>
        )}
      </main>

      <footer className="bg-gray-900 text-center py-4 text-gray-100 text-sm">
        @Book-Finder
      </footer>
    </div>
  );
}
