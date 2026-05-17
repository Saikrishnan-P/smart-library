const INIT_QUEUE = {
  7: {
    bookId: 7,
    bookTitle: "Control Systems Engineering",
    queue: [
      {
        userId: "STU003",
        name: "Rahul M.",
        joinedAt: new Date(Date.now() - 86400000 * 2)
      },
      {
        userId: "STU004",
        name: "Sindhu K.",
        joinedAt: new Date(Date.now() - 86400000)
      },
      {
        userId: "STU005",
        name: "Vijay R.",
        joinedAt: new Date(Date.now() - 3600000 * 5)
      }
    ]
  }
};

export default INIT_QUEUE;