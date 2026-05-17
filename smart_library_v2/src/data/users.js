const DEMO_USERS = [
  {
    id:"STU001", name:"Arun Kumar", dept:"Computer Science", dob:"2004-05-12",
    year:"2nd Year", username:"arun", password:"arun123", email:"arun@college.edu",
    avatar:"AK", borrowHistory:[1,2,10], preferences:["algorithms","python","AI"],
    role:"student"
  },
  {
    id:"STU002", name:"Priya Sharma", dept:"Electronics", dob:"2003-08-22",
    year:"3rd Year", username:"priya", password:"priya123", email:"priya@college.edu",
    avatar:"PS", borrowHistory:[4,7,12], preferences:["signals","control","EM"],
    role:"student"
  },
  {
    id:"ADM001", name:"Dr. Suresh Librarian", dept:"Library", dob:"1980-01-01",
    year:"Staff", username:"admin", password:"admin123", email:"admin@college.edu",
    avatar:"SL", borrowHistory:[], preferences:[],
    role:"admin"
  },
];
export default DEMO_USERS;
