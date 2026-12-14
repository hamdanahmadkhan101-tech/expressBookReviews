const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (isValid(username)) {
    users.push({ "username": username, "password": password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
  } else {
    return res.status(404).json({ message: "User already exists!" });
  }
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const bookList = await Promise.resolve(books);
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: `Book with ISBN ${isbn} not found` });
    }
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  try {
    const booksByAuthor = await new Promise((resolve, reject) => {
      const keys = Object.keys(books);
      const matches = [];
      for (const key of keys) {
        if (books[key].author.toLowerCase() === author) {
          matches.push({ isbn: key, ...books[key] });
        }
      }
      if (matches.length > 0) {
        resolve(matches);
      } else {
        reject({ status: 404, message: `No books found by author ${req.params.author}` });
      }
    });
    return res.status(200).send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4));
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title.toLowerCase();
  try {
    const booksByTitle = await new Promise((resolve, reject) => {
      const keys = Object.keys(books);
      const matches = [];
      for (const key of keys) {
        if (books[key].title.toLowerCase() === title) {
          matches.push({ isbn: key, ...books[key] });
        }
      }
      if (matches.length > 0) {
        resolve(matches);
      } else {
        reject({ status: 404, message: `No books found with title ${req.params.title}` });
      }
    });
    return res.status(200).send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4));
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  } else {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
});

// ============================================================================
// Tasks 10 - 13: Async/Await & Promise Callbacks with Axios
// ============================================================================

// Task 10: Get the list of books available in the shop using async/await with Axios
async function getAllBooks(baseUrl = 'http://localhost:5000') {
  try {
    const response = await axios.get(`${baseUrl}/`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

// Task 11: Get book details based on ISBN using Promise callbacks with Axios
function getBookByISBN(isbn, baseUrl = 'http://localhost:5000') {
  return axios.get(`${baseUrl}/isbn/${isbn}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}

// Task 12: Get book details based on Author using async/await with Axios
async function getBooksByAuthor(author, baseUrl = 'http://localhost:5000') {
  try {
    const response = await axios.get(`${baseUrl}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

// Task 13: Get book details based on Title using async/await with Axios
async function getBooksByTitle(title, baseUrl = 'http://localhost:5000') {
  try {
    const response = await axios.get(`${baseUrl}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;