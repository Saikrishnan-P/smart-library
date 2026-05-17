import { createContext, useContext, useState } from "react";

const FineContext = createContext();

const FINE_PER_DAY = 5; // ₹5 per day

export function FineProvider({ children }) {
  const [fines, setFines] = useState([
    // Demo fine data
    {
      id: "FINE001", userId: "STU001", bookId: 1,
      bookTitle: "Introduction to Algorithms",
      daysLate: 3, amount: 15, status: "Pending",
      dueDate: new Date(Date.now() - 3*86400000),
      returnDate: new Date(),
      createdAt: new Date(Date.now() - 3*86400000)
    },
    {
      id: "FINE002", userId: "STU001", bookId: 2,
      bookTitle: "Python Crash Course",
      daysLate: 7, amount: 35, status: "Paid",
      dueDate: new Date(Date.now() - 10*86400000),
      returnDate: new Date(Date.now() - 3*86400000),
      createdAt: new Date(Date.now() - 10*86400000),
      paidAt: new Date(Date.now() - 2*86400000),
      paymentMethod: "UPI"
    }
  ]);
  const [finePerDay, setFinePerDay] = useState(FINE_PER_DAY);

  function calculateFine(reservation) {
    const due = new Date(reservation.dueDate);
    const now = new Date();
    if (now <= due) return 0;
    const daysLate = Math.ceil((now - due) / 86400000);
    return daysLate * finePerDay;
  }

  function addFine(reservation, user) {
    const due = new Date(reservation.dueDate);
    const now = new Date();
    const daysLate = Math.ceil((now - due) / 86400000);
    if (daysLate <= 0) return null;
    const fine = {
      id: "FINE" + Date.now(),
      userId: user.id,
      bookId: reservation.bookId,
      bookTitle: reservation.bookTitle,
      daysLate,
      amount: daysLate * finePerDay,
      status: "Pending",
      dueDate: reservation.dueDate,
      returnDate: now,
      createdAt: now
    };
    setFines(prev => [fine, ...prev]);
    return fine;
  }

  function payFine(fineId, method = "UPI") {
    setFines(prev => prev.map(f =>
      f.id === fineId
        ? { ...f, status: "Paid", paidAt: new Date(), paymentMethod: method }
        : f
    ));
  }

  function markFinePaid(fineId) {
    setFines(prev => prev.map(f =>
      f.id === fineId ? { ...f, status: "Paid", paidAt: new Date(), paymentMethod: "Cash" } : f
    ));
  }

  function getUserFines(userId) {
    return fines.filter(f => f.userId === userId);
  }

  function getPendingFines(userId) {
    return fines.filter(f => f.userId === userId && f.status === "Pending");
  }

  return (
    <FineContext.Provider value={{
      fines, finePerDay, setFinePerDay,
      calculateFine, addFine, payFine, markFinePaid,
      getUserFines, getPendingFines
    }}>
      {children}
    </FineContext.Provider>
  );
}

export function useFines() { return useContext(FineContext); }
