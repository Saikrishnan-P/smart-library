import { createContext, useContext, useState } from "react";
import BOOKS from "../data/books";
import INIT_QUEUE from "../data/queue";

const LibraryContext = createContext();

export function LibraryProvider({ children }) {
  const [books, setBooks] = useState(BOOKS);
  const [reservations, setReservations] = useState([]);
  const [waitQueue, setWaitQueue] = useState(INIT_QUEUE);
  const [bookRequests, setBookRequests] = useState([]);

  function reserveBook(book, user) {
    const reservation = {
      id: "RES" + Date.now(),
      userId: user.id,
      bookId: book.id,
      bookTitle: book.title,
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 14*86400000),
      status: "Active"
    };
    setReservations(prev => [reservation, ...prev]);
    setBooks(prev => prev.map(b => b.id===book.id ? {...b, available:b.available-1} : b));
    return reservation;
  }

  function returnBook(reservationId) {
    const res = reservations.find(r => r.id === reservationId);
    if (!res) return;
    setReservations(prev => prev.map(r => r.id===reservationId ? {...r, status:"Returned"} : r));
    setBooks(prev => prev.map(b => b.id===res.bookId ? {...b, available:b.available+1} : b));
  }

  function joinQueue(book, user) {
    setWaitQueue(prev => {
      const q = prev[book.id] || { bookId:book.id, queue:[] };
      return {
        ...prev,
        [book.id]: { ...q, queue:[...q.queue, { userId:user.id, name:user.name, joinedAt:new Date() }] }
      };
    });
  }

  return (
    <LibraryContext.Provider value={{
      books, reservations, waitQueue, bookRequests,
      reserveBook, returnBook, joinQueue, setBookRequests
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() { return useContext(LibraryContext); }
