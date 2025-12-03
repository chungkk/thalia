"use client";

import { useState } from "react";

interface BookInfo {
  title: string;
  author: string;
  price: string;
  duration: string;
  imageUrl: string;
  ean: string;
}

export default function Home() {
  const [bookUrl, setBookUrl] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [bookInfo, setBookInfo] = useState<BookInfo | null>(null);

  const fetchBookInfo = async () => {
    if (!bookUrl) return;
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookUrl, action: "info" }),
      });
      const data = await res.json();

      if (data.success) {
        setBookInfo(data.book);
        setResult("Book info loaded!");
      } else {
        setResult(`Error: ${data.error}`);
      }
    } catch (error) {
      setResult(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const addToCartAndRegister = async () => {
    if (!bookUrl || !email || !password) {
      setResult("Please fill in book URL, email and password");
      return;
    }
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookUrl,
          email,
          password,
          firstName,
          lastName,
        }),
      });
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Thalia Audiobook Cart
        </h1>

        <div className="space-y-6">
          {/* Book URL Input */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Thalia Book URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={bookUrl}
                onChange={(e) => setBookUrl(e.target.value)}
                placeholder="https://www.thalia.de/shop/home/artikeldetails/A1077351114"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={fetchBookInfo}
                disabled={loading || !bookUrl}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-4 py-2 rounded-lg font-medium"
              >
                Get Info
              </button>
            </div>
          </div>

          {/* Book Info Display */}
          {bookInfo && (
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="font-bold text-lg mb-2">{bookInfo.title}</h3>
              <p className="text-gray-400">Author: {bookInfo.author}</p>
              <p className="text-gray-400">Duration: {bookInfo.duration}</p>
              <p className="text-green-400 font-bold">Price: {bookInfo.price}</p>
              <p className="text-gray-500 text-sm">EAN: {bookInfo.ean}</p>
            </div>
          )}

          {/* Registration Form */}
          <div className="border-t border-gray-700 pt-6">
            <h2 className="text-xl font-bold mb-4">
              Registration Details (for new account)
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              onClick={addToCartAndRegister}
              disabled={loading || !bookUrl || !email || !password}
              className="mt-6 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-3 rounded-lg font-bold text-lg"
            >
              {loading ? "Processing..." : "Add to Cart & Register"}
            </button>
          </div>

          {/* Result Display */}
          {result && (
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="font-bold mb-2">Result:</h3>
              <pre className="text-sm text-gray-300 whitespace-pre-wrap overflow-auto">
                {result}
              </pre>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-gray-500 text-sm">
          Note: This tool uses browser automation. Make sure Chromium is
          installed on the server.
        </p>
      </div>
    </main>
  );
}
