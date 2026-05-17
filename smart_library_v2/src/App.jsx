import { useState, useCallback } from "react";
import { useAuth } from "./context/AuthContext";
import { useLibrary } from "./context/LibraryContext";
import { useNotification } from "./context/NotificationContext";
import { useAI } from "./context/AIContext";
import { useFines } from "./context/FineContext";
import { getRecommendations } from "./services/recommendationService";
import { sendEmail } from "./services/emailService";
import { toDateStr, addDays, fmtTime } from "./utils/dateUtils";
import FaceRecognition from "./components/auth/FaceRecognition";
import QRCode from "./components/qr/QRCode";
import DEPTS from "./data/departments";
import DEMO_USERS from "./data/users";
const DEMO_USERS_NAMES = DEMO_USERS.map(u => u.name);
import MONTHLY_DATA from "./data/analytics";

const G = "#0F6E56";
const GD = "#0a5040";
const HERO = "linear-gradient(135deg, #0a2e22 0%, #0F6E56 60%, #1a4a35 100%)";

// ─── Shared UI ────────────────────────────────────────────────
function Btn({ children, onClick, variant="primary", style={}, disabled=false }) {
  const base = {
    padding:"10px 22px", borderRadius:10, fontWeight:700, fontSize:14,
    cursor: disabled?"not-allowed":"pointer", border:"none", transition:"all .15s",
    opacity: disabled ? 0.6 : 1, ...style
  };
  const styles = {
    primary: { background:G, color:"#fff" },
    outline: { background:"#fff", color:G, border:`1.5px solid ${G}` },
    ghost:   { background:"transparent", color:G },
    danger:  { background:"#ef4444", color:"#fff" },
    warning: { background:"#f59e0b", color:"#fff" },
  };
  return <button style={{...base,...styles[variant]}} onClick={onClick} disabled={disabled}>{children}</button>;
}

function Card({ children, style={} }) {
  return (
    <div style={{background:"#fff",borderRadius:16,border:"1px solid #e8edf2",
      padding:"1.5rem",boxShadow:"0 1px 4px rgba(0,0,0,.05)",...style}}>
      {children}
    </div>
  );
}

function Badge({ children, color=G }) {
  return (
    <span style={{
      background: color+"22", color, padding:"3px 10px",
      borderRadius:20, fontSize:12, fontWeight:600
    }}>{children}</span>
  );
}

function Stars({ rating }) {
  return (
    <span style={{color:"#f59e0b",fontSize:13}}>
      {"★".repeat(Math.round(rating))}{"☆".repeat(5-Math.round(rating))}
      <span style={{color:"#888",marginLeft:4}}>{rating}</span>
    </span>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div style={{
      position:"fixed",bottom:24,right:24,zIndex:9999,
      background: toast.type==="error" ? "#ef4444" : G,
      color:"#fff",padding:"12px 20px",borderRadius:12,
      fontWeight:600,fontSize:14,boxShadow:"0 4px 20px rgba(0,0,0,.2)",
      maxWidth:320
    }}>
      {toast.type==="success"?"✓ ":toast.type==="error"?"✗ ":"ℹ "}{toast.msg}
    </div>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────
function LoginPage() {
  const { login, signup, faceLogin } = useAuth();
  const { showToast } = useNotification();
  const [tab, setTab] = useState("signin");
  const [authMode, setAuthMode] = useState("password");
  const [form, setForm] = useState({ username:"", password:"" });
  const [signupForm, setSignupForm] = useState({ name:"",email:"",dept:"Computer Science",dob:"",year:"1st Year" });
  const [error, setError] = useState("");

  function handleLogin(e) {
    e.preventDefault();
    const res = login(form);
    if (!res.success) setError(res.message);
    else { setError(""); showToast(`Welcome back, ${res.user.name}!`); }
  }

  function handleSignup(e) {
    e.preventDefault();
    if (!signupForm.name||!signupForm.email||!signupForm.dob) { setError("Please fill all fields"); return; }
    const res = signup(signupForm);
    showToast(`Account created! Login: ${res.username} / ${res.password}`);
  }

  function handleFaceSuccess(name) {
    const res = faceLogin(name);
    if (res.success) {
      const isNew = !DEMO_USERS_NAMES.includes(res.user.name);
      if (isNew) {
        showToast(`New account created! Login: ${res.user.username} / ${res.user.password}`, "info");
      } else {
        showToast(`Welcome back, ${res.user.name}!`);
      }
    }
  }

  const tabStyle = (active) => ({
    flex:1, padding:"10px", border:"none", cursor:"pointer",
    borderRadius:8, fontWeight:600, fontSize:14, transition:"all .15s",
    background: active ? G : "transparent",
    color: active ? "#fff" : "#666"
  });

  const authTabStyle = (active) => ({
    flex:1, padding:"10px 16px", border: active?`1.5px solid ${G}`:"1.5px solid #e0e0e0",
    cursor:"pointer", borderRadius:10, fontWeight:600, fontSize:13,
    background: active ? G : "#fff", color: active?"#fff":"#666",
    display:"flex",alignItems:"center",justifyContent:"center",gap:6
  });

  return (
    <div style={{ minHeight:"100vh", display:"flex", fontFamily:"system-ui,sans-serif" }}>
      <div style={{
        flex:1, background:HERO, padding:"3rem", display:"flex",
        flexDirection:"column", justifyContent:"center", color:"#fff", minWidth:0
      }}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"3rem"}}>
          <div style={{width:48,height:48,background:"rgba(255,255,255,.15)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>📚</div>
          <div>
            <div style={{fontSize:20,fontWeight:800,letterSpacing:"-0.5px"}}>Library<span style={{color:"#6ee7b7"}}>AI</span></div>
            <div style={{fontSize:11,opacity:.7,letterSpacing:"1.5px",textTransform:"uppercase"}}>Intelligent System</div>
          </div>
        </div>
        <h1 style={{fontSize:42,fontWeight:900,lineHeight:1.15,margin:"0 0 1rem",letterSpacing:"-1px"}}>
          Smart Library<br/>for the Modern Campus
        </h1>
        <p style={{opacity:.8,lineHeight:1.7,marginBottom:"2.5rem",maxWidth:400}}>
          AI-powered recommendations, QR smart issue, face recognition login,
          real-time queues, fine management, admin controls, and automated reports — all in one platform.
        </p>
        {[
          ["🤖","AI Book Recommendations","Personalized picks based on your history"],
          ["📱","QR Smart Issue System","Contactless book pickup & return"],
          ["💰","Auto Fine Calculator","Automatic late fee tracking & UPI payment"],
          ["🛡️","Admin Dashboard","Manage books, users, fines & reports"],
        ].map(([icon,title,sub])=>(
          <div key={title} style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
            <div style={{width:36,height:36,background:"rgba(255,255,255,.12)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{icon}</div>
            <div>
              <div style={{fontWeight:700,fontSize:14}}>{title}</div>
              <div style={{opacity:.65,fontSize:12}}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{width:440,padding:"3rem",display:"flex",flexDirection:"column",justifyContent:"center",background:"#fff",flexShrink:0}}>
        <h2 style={{margin:"0 0 4px",fontSize:24,fontWeight:800,color:"#111"}}>
          {tab==="signin" ? "Sign in to your account" : "Create your account"}
        </h2>
        <p style={{color:"#888",fontSize:14,marginBottom:"1.5rem"}}>
          {tab==="signin" ? "Welcome back! Enter your credentials." : "Join the library system in seconds."}
        </p>
        <div style={{display:"flex",gap:4,background:"#f5f5f5",borderRadius:10,padding:4,marginBottom:"1.5rem"}}>
          <button style={tabStyle(tab==="signin")} onClick={()=>{setTab("signin");setError("");}}>Sign In</button>
          <button style={tabStyle(tab==="signup")} onClick={()=>{setTab("signup");setError("");}}>Create Account</button>
        </div>

        {tab==="signin" && (
          <>
            <div style={{display:"flex",gap:8,marginBottom:"1.5rem"}}>
              <button style={authTabStyle(authMode==="password")} onClick={()=>setAuthMode("password")}>🔑 Password</button>
              <button style={authTabStyle(authMode==="face")} onClick={()=>setAuthMode("face")}>👤 Face ID</button>
            </div>
            {authMode==="password" ? (
              <form onSubmit={handleLogin}>
                <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>Username</label>
                <input style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,marginBottom:16,boxSizing:"border-box",outline:"none"}}
                  placeholder="Enter username" value={form.username} onChange={e=>setForm(f=>({...f,username:e.target.value}))}/>
                <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>Password</label>
                <input type="password" style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,marginBottom:16,boxSizing:"border-box",outline:"none"}}
                  placeholder="Enter password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
                {error && <p style={{color:"#ef4444",fontSize:13,margin:"0 0 12px"}}>{error}</p>}
                <Btn style={{width:"100%",padding:"13px"}} onClick={handleLogin}>Sign In →</Btn>
                <p style={{textAlign:"center",fontSize:12,color:"#999",marginTop:16}}>
                  Student: <strong>arun / arun123</strong> &nbsp;|&nbsp; Admin: <strong>admin / admin123</strong>
                </p>
              </form>
            ) : (
              <FaceRecognition onSuccess={handleFaceSuccess} onCancel={()=>setAuthMode("password")} currentUser={null}/>
            )}
          </>
        )}

        {tab==="signup" && (
          <form onSubmit={handleSignup}>
            {[
              {label:"Full Name *",key:"name",type:"text",placeholder:"Your full name"},
              {label:"Email Address *",key:"email",type:"email",placeholder:"your@college.edu"},
            ].map(f=>(
              <div key={f.key} style={{marginBottom:16}}>
                <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>{f.label}</label>
                <input type={f.type} style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,boxSizing:"border-box",outline:"none"}}
                  placeholder={f.placeholder} value={signupForm[f.key]} onChange={e=>setSignupForm(sf=>({...sf,[f.key]:e.target.value}))}/>
              </div>
            ))}
            <div style={{marginBottom:16}}>
              <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>Department *</label>
              <select style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,boxSizing:"border-box",background:"#fff"}}
                value={signupForm.dept} onChange={e=>setSignupForm(sf=>({...sf,dept:e.target.value}))}>
                {DEPTS.filter(d=>d!=="All").map(d=><option key={d}>{d}</option>)}
              </select>
            </div>
            <div style={{display:"flex",gap:12,marginBottom:16}}>
              <div style={{flex:1}}>
                <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>Date of Birth *</label>
                <input type="date" style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,boxSizing:"border-box"}}
                  value={signupForm.dob} onChange={e=>setSignupForm(sf=>({...sf,dob:e.target.value}))}/>
              </div>
              <div style={{flex:1}}>
                <label style={{fontSize:13,fontWeight:600,color:"#333",display:"block",marginBottom:6}}>Year</label>
                <select style={{width:"100%",padding:"12px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,boxSizing:"border-box",background:"#fff"}}
                  value={signupForm.year} onChange={e=>setSignupForm(sf=>({...sf,year:e.target.value}))}>
                  {["1st Year","2nd Year","3rd Year","4th Year"].map(y=><option key={y}>{y}</option>)}
                </select>
              </div>
            </div>
            {error && <p style={{color:"#ef4444",fontSize:13,margin:"0 0 12px"}}>{error}</p>}
            <Btn style={{width:"100%",padding:"13px"}}>Create Account & Send Welcome Email →</Btn>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── FINE HISTORY PAGE (User) ─────────────────────────────────
function FineHistoryPage({ user }) {
  const { getUserFines, payFine } = useFines();
  const { showToast } = useNotification();
  const [payingId, setPayingId] = useState(null);
  const [payMethod, setPayMethod] = useState("UPI");
  const userFines = getUserFines(user.id);
  const pending = userFines.filter(f=>f.status==="Pending");
  const paid = userFines.filter(f=>f.status==="Paid");

  function handlePay(fine) {
    setPayingId(fine.id);
  }

  function confirmPay(fineId) {
    payFine(fineId, payMethod);
    setPayingId(null);
    showToast(`Fine paid via ${payMethod}! ₹${userFines.find(f=>f.id===fineId)?.amount}`);
  }

  return (
    <div>
      <div style={{marginBottom:24}}>
        <h2 style={{margin:0,fontSize:22,fontWeight:800}}>💰 Fine History</h2>
        <p style={{margin:0,color:"#888",fontSize:14}}>View and pay your library fines</p>
      </div>

      {/* Summary */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24}}>
        <Card style={{textAlign:"center"}}>
          <div style={{fontSize:26,marginBottom:4}}>⚠️</div>
          <div style={{fontSize:28,fontWeight:800,color:"#ef4444"}}>₹{pending.reduce((s,f)=>s+f.amount,0)}</div>
          <div style={{fontSize:13,fontWeight:600,color:"#333"}}>Pending Fines</div>
        </Card>
        <Card style={{textAlign:"center"}}>
          <div style={{fontSize:26,marginBottom:4}}>✅</div>
          <div style={{fontSize:28,fontWeight:800,color:G}}>₹{paid.reduce((s,f)=>s+f.amount,0)}</div>
          <div style={{fontSize:13,fontWeight:600,color:"#333"}}>Total Paid</div>
        </Card>
        <Card style={{textAlign:"center"}}>
          <div style={{fontSize:26,marginBottom:4}}>📋</div>
          <div style={{fontSize:28,fontWeight:800,color:"#3b82f6"}}>{userFines.length}</div>
          <div style={{fontSize:13,fontWeight:600,color:"#333"}}>Total Fines</div>
        </Card>
      </div>

      {/* Payment modal */}
      {payingId && (() => {
        const fine = userFines.find(f=>f.id===payingId);
        return (
          <div style={{
            position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:1000,
            display:"flex",alignItems:"center",justifyContent:"center"
          }}>
            <Card style={{width:400,margin:"auto"}}>
              <h3 style={{margin:"0 0 16px",fontSize:18,fontWeight:800}}>💳 Pay Fine</h3>
              <div style={{background:"#fef9c3",borderRadius:10,padding:"12px 16px",marginBottom:16}}>
                <div style={{fontWeight:700,fontSize:15}}>{fine.bookTitle}</div>
                <div style={{fontSize:13,color:"#666",marginTop:4}}>
                  {fine.daysLate} days late · ₹5/day = <strong>₹{fine.amount}</strong>
                </div>
              </div>
              <div style={{marginBottom:16}}>
                <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:8}}>Payment Method</label>
                <div style={{display:"flex",gap:8}}>
                  {["UPI","Razorpay","Cash"].map(m=>(
                    <button key={m} onClick={()=>setPayMethod(m)} style={{
                      flex:1,padding:"10px",borderRadius:10,cursor:"pointer",fontWeight:600,fontSize:13,
                      background:payMethod===m?G:"#f5f5f5",color:payMethod===m?"#fff":"#333",
                      border:payMethod===m?`2px solid ${G}`:"2px solid transparent"
                    }}>
                      {m==="UPI"?"📲 UPI":m==="Razorpay"?"💳 Razorpay":"💵 Cash"}
                    </button>
                  ))}
                </div>
              </div>
              {payMethod==="UPI" && (
                <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:10,padding:12,marginBottom:16,textAlign:"center"}}>
                  <div style={{fontSize:12,color:"#666",marginBottom:8}}>Pay via UPI</div>
                  <div style={{background:"white",borderRadius:8,padding:12,display:"inline-block",fontSize:24,letterSpacing:2,border:"2px dashed #bbf7d0"}}>
                    📲 library@upi
                  </div>
                  <div style={{fontSize:12,color:"#888",marginTop:8}}>Send ₹{fine.amount} to library@upi</div>
                </div>
              )}
              {payMethod==="Razorpay" && (
                <div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:10,padding:12,marginBottom:16,textAlign:"center"}}>
                  <div style={{fontSize:13,color:"#3b82f6",fontWeight:600,marginBottom:8}}>💳 Razorpay Integration</div>
                  <div style={{fontSize:12,color:"#666"}}>In production, Razorpay SDK would open here.<br/>Amount: ₹{fine.amount}</div>
                </div>
              )}
              <div style={{display:"flex",gap:10}}>
                <Btn variant="outline" style={{flex:1}} onClick={()=>setPayingId(null)}>Cancel</Btn>
                <Btn style={{flex:1}} onClick={()=>confirmPay(fine.id)}>Confirm Payment ₹{fine.amount}</Btn>
              </div>
            </Card>
          </div>
        );
      })()}

      {/* Pending fines */}
      {pending.length > 0 && (
        <Card style={{marginBottom:20}}>
          <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:"#ef4444"}}>⚠️ Pending Fines</h3>
          {pending.map(fine=>(
            <div key={fine.id} style={{
              display:"flex",alignItems:"center",gap:14,padding:"14px 0",
              borderBottom:"1px solid #f0f0f0"
            }}>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{fine.bookTitle}</div>
                <div style={{fontSize:12,color:"#888",marginTop:2}}>
                  Due: {toDateStr(fine.dueDate)} · Returned: {toDateStr(fine.returnDate)} · {fine.daysLate} days late
                </div>
              </div>
              <div style={{textAlign:"right",marginRight:12}}>
                <div style={{fontWeight:800,fontSize:18,color:"#ef4444"}}>₹{fine.amount}</div>
                <div style={{fontSize:11,color:"#aaa"}}>₹5 × {fine.daysLate} days</div>
              </div>
              <Btn style={{fontSize:13,padding:"8px 16px"}} onClick={()=>handlePay(fine)}>Pay Now</Btn>
            </div>
          ))}
        </Card>
      )}

      {/* Paid fines */}
      <Card>
        <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700,color:G}}>✅ Payment History</h3>
        {paid.length===0 ? (
          <div style={{color:"#aaa",fontSize:13,textAlign:"center",padding:"1rem"}}>No payment history</div>
        ) : paid.map(fine=>(
          <div key={fine.id} style={{
            display:"flex",alignItems:"center",gap:14,padding:"12px 0",
            borderBottom:"1px solid #f0f0f0",opacity:.8
          }}>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:14}}>{fine.bookTitle}</div>
              <div style={{fontSize:12,color:"#888",marginTop:2}}>
                {fine.daysLate} days late · Paid on {toDateStr(fine.paidAt)} via {fine.paymentMethod}
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontWeight:700,fontSize:16,color:G}}>₹{fine.amount}</div>
              <Badge color={G}>Paid</Badge>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────
function Dashboard({ user, onNavigate }) {
  const { reservations } = useLibrary();
  const { getPendingFines } = useFines();
  const myReservations = reservations.filter(r => r.userId === user.id && r.status==="Active");
  const pendingFines = getPendingFines(user.id);

  const stats = [
    { label:"Books Borrowed", value:user.borrowHistory.length, icon:"📖", color:"#0F6E56" },
    { label:"Active Loans",   value:myReservations.length,    icon:"📋", color:"#3b82f6" },
    { label:"Books Read",     value:user.borrowHistory.length, icon:"✅", color:"#8b5cf6" },
    { label:"Pending Fines",  value:`₹${pendingFines.reduce((s,f)=>s+f.amount,0)}`, icon:"💰", color:pendingFines.length>0?"#ef4444":"#16a34a" },
  ];

  return (
    <div>
      <div style={{
        background:HERO, borderRadius:20, padding:"2rem",
        color:"#fff", marginBottom:24, display:"flex", justifyContent:"space-between", alignItems:"center"
      }}>
        <div>
          <div style={{fontSize:13,opacity:.7,marginBottom:4}}>Good day,</div>
          <h2 style={{margin:0,fontSize:28,fontWeight:800}}>{user.name} 👋</h2>
          <div style={{opacity:.8,marginTop:6,fontSize:14}}>
            {user.dept} • {user.year} • {user.id}
          </div>
        </div>
        <div style={{textAlign:"right",fontSize:13,opacity:.8}}>
          <div>{new Date().toLocaleDateString("en-IN",{weekday:"long"})}</div>
          <div style={{fontSize:22,fontWeight:700}}>{new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short"})}</div>
        </div>
      </div>

      {pendingFines.length > 0 && (
        <div style={{
          background:"#fef2f2",border:"1.5px solid #fecaca",borderRadius:14,
          padding:"14px 20px",marginBottom:20,display:"flex",alignItems:"center",gap:14,
          cursor:"pointer"
        }} onClick={()=>onNavigate("fines")}>
          <div style={{fontSize:24}}>⚠️</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,color:"#ef4444",fontSize:14}}>You have {pendingFines.length} pending fine(s)</div>
            <div style={{fontSize:12,color:"#888"}}>Total: ₹{pendingFines.reduce((s,f)=>s+f.amount,0)} — Click to pay now</div>
          </div>
          <Btn variant="danger" style={{fontSize:13,padding:"8px 16px"}}>Pay Fines</Btn>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
        {stats.map(s=>(
          <Card key={s.label} style={{textAlign:"center"}}>
            <div style={{fontSize:28,marginBottom:4}}>{s.icon}</div>
            <div style={{fontSize:28,fontWeight:800,color:s.color}}>{s.value}</div>
            <div style={{fontSize:12,color:"#888",fontWeight:500}}>{s.label}</div>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16,marginBottom:24}}>
        {[
          {icon:"🤖",label:"AI Book Recommendations",sub:"Get personalized picks",page:"ai",bg:"#f0fdf4",border:"#bbf7d0"},
          {icon:"📱",label:"Issue / Return a Book",sub:"QR-based smart system",page:"qr",bg:"#eff6ff",border:"#bfdbfe"},
          {icon:"💰",label:"My Fines & Payments",sub:"View & pay fines online",page:"fines",bg:"#fef9c3",border:"#fde68a"},
          {icon:"📚",label:"Browse All Books",sub:"Search our catalogue",page:"books",bg:"#fff7ed",border:"#fed7aa"},
        ].map(a=>(
          <div key={a.label} onClick={()=>onNavigate(a.page)}
            style={{
              background:a.bg,border:`1px solid ${a.border}`,borderRadius:14,
              padding:"1.2rem",cursor:"pointer",display:"flex",alignItems:"center",gap:14,
              transition:"transform .15s",userSelect:"none"
            }}
            onMouseOver={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseOut={e=>e.currentTarget.style.transform="translateY(0)"}
          >
            <div style={{fontSize:28}}>{a.icon}</div>
            <div>
              <div style={{fontWeight:700,fontSize:14,color:"#111"}}>{a.label}</div>
              <div style={{fontSize:12,color:"#666"}}>{a.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {myReservations.length > 0 && (
        <Card>
          <h3 style={{margin:"0 0 16px",fontSize:16,fontWeight:700}}>📋 Active Loans</h3>
          {myReservations.map(r=>{
            const isOverdue = new Date() > new Date(r.dueDate);
            return (
              <div key={r.id} style={{
                display:"flex",justifyContent:"space-between",alignItems:"center",
                padding:"12px 0",borderBottom:"1px solid #f0f0f0"
              }}>
                <div>
                  <div style={{fontWeight:600,fontSize:14}}>{r.bookTitle}</div>
                  <div style={{fontSize:12,color:isOverdue?"#ef4444":"#888"}}>
                    Due: {toDateStr(r.dueDate)} {isOverdue?"⚠️ OVERDUE":""}
                  </div>
                </div>
                <Badge color={isOverdue?"#ef4444":G}>{isOverdue?"Overdue":"Active"}</Badge>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

// ─── AI RECOMMENDATIONS ───────────────────────────────────────
function AIRecommendations({ user }) {
  const { books, reserveBook, waitQueue, joinQueue } = useLibrary();
  const { showToast, pushNotification } = useNotification();
  const { aiChat, aiLoading, sendAiMessage } = useAI();
  const [chatInput, setChatInput] = useState("");
  const [filter, setFilter] = useState("All");
  const recs = getRecommendations(user, books);

  function handleReserve(book) {
    if (book.available === 0) {
      joinQueue(book, user);
      showToast(`Added to waitlist for "${book.title}"`, "info");
    } else {
      const res = reserveBook(book, user);
      sendEmail(user.email, "Book Reserved", `You reserved "${book.title}". Due: ${toDateStr(addDays(new Date(),14))}`);
      pushNotification({ title:"Book Reserved", message:`"${book.title}" reserved successfully` });
      showToast(`"${book.title}" reserved! Email sent.`);
    }
  }

  async function handleChat() {
    if (!chatInput.trim()) return;
    const msg = chatInput; setChatInput("");
    const bookList = books.map(b => `- "${b.title}" by ${b.author} | Genre: ${b.dept} | Available: ${b.available}/${b.total} copies | Rating: ${b.rating}`).join("\n");
    const sys = `You are a precise library assistant. Answer in 2-4 sentences maximum. No lengthy explanations.\n\nUSER: ${user.name} | Department: ${user.dept} | Interests: ${user.preferences.join(", ")}\n\nLIBRARY BOOKS (use ONLY these books in recommendations):\n${bookList}\n\nSTRICT RULES:\n1. Only recommend books from the list above.\n2. If a book has 0 available copies, say it is currently unavailable.\n3. Give a direct answer — no filler phrases like "I can also check" or "feel free to ask".\n4. If no book matches, say so in one sentence and suggest the closest available option.\n5. Keep responses short and to the point.`;
    await sendAiMessage(msg, sys);
  }

  const filteredRecs = filter === "All" ? recs : recs.filter(b => b.dept === filter);

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:800}}>🤖 AI Book Recommendations</h2>
          <p style={{margin:0,color:"#888",fontSize:14}}>Personalized picks based on your reading history & preferences</p>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
        {DEPTS.map(d=>(
          <button key={d} onClick={()=>setFilter(d)} style={{
            padding:"6px 16px",borderRadius:20,border:"1.5px solid",cursor:"pointer",
            fontWeight:600,fontSize:13,transition:"all .15s",
            background:filter===d?G:"#fff",color:filter===d?"#fff":G,borderColor:filter===d?G:"#ddd"
          }}>{d}</button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:28}}>
        {filteredRecs.map(book=>{
          const inQueue = waitQueue[book.id]?.queue.some(q=>q.userId===user.id);
          return (
            <Card key={book.id} style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{height:100,background:book.cover,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36}}>📖</div>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",marginBottom:4}}>
                  <div style={{fontWeight:700,fontSize:14,lineHeight:1.3,flex:1}}>{book.title}</div>
                  {book.aiScore && <Badge color="#7c3aed">AI {book.aiScore}</Badge>}
                </div>
                <div style={{fontSize:12,color:"#888",marginBottom:6}}>{book.author}</div>
                <Stars rating={book.rating}/>
                <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
                  <Badge color="#0284c7">{book.dept}</Badge>
                  {book.available===0 ? <Badge color="#ef4444">Unavailable</Badge> : <Badge color="#16a34a">{book.available} available</Badge>}
                </div>
              </div>
              <Btn onClick={()=>handleReserve(book)} variant={book.available===0?"outline":"primary"} style={{width:"100%",fontSize:13}} disabled={inQueue}>
                {inQueue?"✓ In Queue":book.available===0?"Join Waitlist":"Reserve Book"}
              </Btn>
            </Card>
          );
        })}
      </div>
      <Card>
        <h3 style={{margin:"0 0 16px",fontSize:16,fontWeight:700}}>💬 Ask AI Librarian</h3>
        <div style={{height:220,overflowY:"auto",background:"#f9fafb",borderRadius:10,padding:12,marginBottom:12,display:"flex",flexDirection:"column",gap:10}}>
          {aiChat.length===0 && <div style={{color:"#aaa",fontSize:13,textAlign:"center",marginTop:60}}>Ask me anything about books, recommendations, or library services!</div>}
          {aiChat.map((m,i)=>(
            <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
              <div style={{maxWidth:"75%",padding:"10px 14px",borderRadius:12,fontSize:13,lineHeight:1.5,background:m.role==="user"?G:"#fff",color:m.role==="user"?"#fff":"#333",border:m.role==="assistant"?"1px solid #e0e0e0":"none"}}>
                {m.text}
              </div>
            </div>
          ))}
          {aiLoading && <div style={{fontSize:13,color:"#888",fontStyle:"italic"}}>AI is thinking...</div>}
        </div>
        <div style={{display:"flex",gap:8}}>
          <input style={{flex:1,padding:"10px 14px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,outline:"none"}}
            placeholder="Ask about books, topics, recommendations..."
            value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleChat()}/>
          <Btn onClick={handleChat} disabled={aiLoading||!chatInput.trim()}>Send</Btn>
        </div>
      </Card>
    </div>
  );
}

// ─── QR SMART ISSUE ───────────────────────────────────────────
function QRIssueSystem({ user }) {
  const { books, reservations, reserveBook, returnBook, waitQueue, joinQueue } = useLibrary();
  const { fines: allFines, calculateFine, addFine, getPendingFines } = useFines();
  const { showToast, pushNotification } = useNotification();
  const [activeQR, setActiveQR] = useState(null);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("All");
  const myActive = reservations.filter(r=>r.userId===user.id&&r.status==="Active");
  const pendingFines = getPendingFines(user.id);

  function handleIssue(book) {
    if (pendingFines.length > 0) {
      showToast("Please pay pending fines before borrowing!", "error");
      return;
    }
    if (book.available === 0) {
      joinQueue(book, user);
      showToast(`Added to waitlist for "${book.title}"`, "info");
      return;
    }
    const res = reserveBook(book, user);
    // Send reminder email (simulated)
    const dueDate = addDays(new Date(), 14);
    const reminderDate = addDays(new Date(), 13);
    sendEmail(user.email,"Book Issued",`"${book.title}" issued. Due: ${toDateStr(dueDate)}. Reminder will be sent on ${toDateStr(reminderDate)}.`);
    pushNotification({title:"Book Issued",message:`"${book.title}" issued — due in 14 days`});
    setActiveQR({ type:"issue", bookId:book.id, bookTitle:book.title,
      data:`ISSUE|${user.id}|${book.id}|${book.title}|${res.id}|${toDateStr(dueDate)}` });
    showToast(`"${book.title}" issued! Reminder email set for ${toDateStr(reminderDate)}.`);
  }

  function handleReturn(res) {
    const fine = addFine(res, user);
    returnBook(res.id);
    if (fine && fine.amount > 0) {
      sendEmail(user.email,"Book Returned - Fine Applied",`"${res.bookTitle}" returned. Late fine: ₹${fine.amount} (${fine.daysLate} days × ₹5). Please pay at library.`);
      showToast(`"${res.bookTitle}" returned. Fine: ₹${fine.amount} applied!`, "error");
    } else {
      sendEmail(user.email,"Book Returned",`"${res.bookTitle}" returned successfully. No fine.`);
      showToast(`"${res.bookTitle}" returned!`);
    }
    setActiveQR({ type:"return", bookTitle:res.bookTitle,
      data:`RETURN|${user.id}|${res.bookId}|${res.bookTitle}|${res.id}` });
  }

  const filtered = books.filter(b=>{
    const q = search.toLowerCase();
    const matchQ = b.title.toLowerCase().includes(q)||b.author.toLowerCase().includes(q);
    const matchD = filterDept==="All"||b.dept===filterDept;
    return matchQ && matchD;
  });

  return (
    <div>
      <div style={{marginBottom:24}}>
        <h2 style={{margin:0,fontSize:22,fontWeight:800}}>📱 QR Smart Issue System</h2>
        <p style={{margin:0,color:"#888",fontSize:14}}>Contactless book pickup & return with QR codes. Fine reminder sent 1 day before due date.</p>
      </div>

      {pendingFines.length > 0 && (
        <div style={{background:"#fef2f2",border:"1.5px solid #fecaca",borderRadius:12,padding:"12px 16px",marginBottom:16,fontSize:13,color:"#ef4444",fontWeight:600}}>
          ⚠️ You have ₹{pendingFines.reduce((s,f)=>s+f.amount,0)} in unpaid fines. Pay before borrowing new books.
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 340px",gap:20}}>
        <div>
          <div style={{display:"flex",gap:10,marginBottom:16}}>
            <input style={{flex:1,padding:"10px 14px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,outline:"none"}}
              placeholder="Search books..." value={search} onChange={e=>setSearch(e.target.value)}/>
            <select style={{padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,background:"#fff"}}
              value={filterDept} onChange={e=>setFilterDept(e.target.value)}>
              {DEPTS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10,maxHeight:520,overflowY:"auto"}}>
            {filtered.map(book=>{
              const alreadyBorrowed = myActive.some(r=>r.bookId===book.id);
              const inQueue = waitQueue[book.id]?.queue.some(q=>q.userId===user.id);
              return (
                <div key={book.id} style={{background:"#fff",borderRadius:12,border:"1px solid #e8edf2",padding:"14px",display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:50,height:60,background:book.cover,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>📖</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:700,fontSize:14,marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{book.title}</div>
                    <div style={{fontSize:12,color:"#888",marginBottom:6}}>{book.author}</div>
                    <div style={{display:"flex",gap:6}}>
                      <Badge color="#0284c7">{book.dept}</Badge>
                      {book.available>0 ? <Badge color="#16a34a">{book.available}/{book.total} avail</Badge> : <Badge color="#ef4444">Unavailable</Badge>}
                    </div>
                  </div>
                  {alreadyBorrowed ? <Badge color="#f59e0b">Borrowed</Badge> : (
                    <Btn onClick={()=>handleIssue(book)} variant={book.available===0?"outline":"primary"}
                      style={{fontSize:12,padding:"8px 14px",flexShrink:0}} disabled={inQueue}>
                      {inQueue?"Queued":book.available===0?"Join Queue":"Issue"}
                    </Btn>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {activeQR ? (
            <Card style={{textAlign:"center"}}>
              <div style={{fontSize:12,fontWeight:700,textTransform:"uppercase",color:activeQR.type==="issue"?G:"#3b82f6",marginBottom:12,letterSpacing:"0.5px"}}>
                {activeQR.type==="issue"?"📤 Issue QR Code":"📥 Return QR Code"}
              </div>
              <div style={{fontWeight:600,marginBottom:12,fontSize:14}}>{activeQR.bookTitle}</div>
              <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
                <QRCode data={activeQR.data} size={160}/>
              </div>
              <div style={{fontSize:12,color:"#888",lineHeight:1.5}}>Show this QR at the library counter to complete your {activeQR.type}.</div>
              <Btn variant="ghost" style={{marginTop:12,fontSize:12}} onClick={()=>setActiveQR(null)}>✕ Close</Btn>
            </Card>
          ) : (
            <Card style={{textAlign:"center",color:"#aaa",padding:"2rem"}}>
              <div style={{fontSize:40,marginBottom:8}}>📱</div>
              <div style={{fontSize:13}}>Issue or return a book to generate a QR code</div>
            </Card>
          )}
          <Card>
            <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700}}>📋 My Active Loans</h3>
            {myActive.length===0 ? (
              <div style={{color:"#aaa",fontSize:13,textAlign:"center",padding:"1rem"}}>No active loans</div>
            ) : myActive.map(r=>{
              const isOverdue = new Date() > new Date(r.dueDate);
              const potentialFine = isOverdue ? Math.ceil((new Date()-new Date(r.dueDate))/86400000)*5 : 0;
              return (
                <div key={r.id} style={{borderBottom:"1px solid #f0f0f0",paddingBottom:12,marginBottom:12}}>
                  <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>{r.bookTitle}</div>
                  <div style={{fontSize:11,marginBottom:4}}>
                    <span style={{color:isOverdue?"#ef4444":"#888"}}>Due: {toDateStr(r.dueDate)}</span>
                    {isOverdue && <span style={{color:"#ef4444",fontWeight:700}}> · Fine: ₹{potentialFine}</span>}
                  </div>
                  <Btn variant="outline" style={{fontSize:12,padding:"6px 12px"}} onClick={()=>handleReturn(r)}>
                    Return & Get QR
                  </Btn>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── ANALYTICS DASHBOARD ──────────────────────────────────────
function AnalyticsDashboard({ user }) {
  const { books, reservations } = useLibrary();
  const { fines } = useFines();

  const totalBorrows = MONTHLY_DATA.reduce((s,m)=>s+m.borrows,0);
  const totalBooks = books.reduce((s,b)=>s+b.total,0);
  const availableBooks = books.reduce((s,b)=>s+b.available,0);
  const activeLoans = reservations.filter(r=>r.status==="Active").length;
  const overdueLoans = reservations.filter(r=>r.status==="Active"&&new Date()>new Date(r.dueDate));

  const maxBorrows = Math.max(...MONTHLY_DATA.map(m=>m.borrows));
  const topBooks = [...books].sort((a,b)=>b.borrows-a.borrows).slice(0,5);
  const deptStats = books.reduce((acc,b)=>{acc[b.dept]=(acc[b.dept]||0)+b.borrows;return acc;},{});
  const maxDept = Math.max(...Object.values(deptStats));

  // Peak hours data (simulated)
  const peakHours = [
    {hour:"8AM",count:12},{hour:"9AM",count:34},{hour:"10AM",count:67},{hour:"11AM",count:89},
    {hour:"12PM",count:45},{hour:"1PM",count:23},{hour:"2PM",count:78},{hour:"3PM",count:95},
    {hour:"4PM",count:82},{hour:"5PM",count:56},{hour:"6PM",count:31},{hour:"7PM",count:18}
  ];
  const maxHour = Math.max(...peakHours.map(h=>h.count));

  function exportCSV() {
    const rows = [
      ["Book Title","Author","Department","Total Copies","Available","Borrows","Rating"],
      ...books.map(b=>[b.title,b.author,b.dept,b.total,b.available,b.borrows,b.rating])
    ];
    const csv = rows.map(r=>r.join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="library_report.csv"; a.click();
  }

  function exportFinesCSV() {
    const rows = [
      ["Fine ID","User ID","Book Title","Days Late","Amount","Status","Due Date","Return Date"],
      ...fines.map(f=>[f.id,f.userId,f.bookTitle,f.daysLate,f.amount,f.status,toDateStr(f.dueDate),toDateStr(f.returnDate)])
    ];
    const csv = rows.map(r=>r.join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="fine_report.csv"; a.click();
  }

  function exportOverdueCSV() {
    const rows = [
      ["Reservation ID","User ID","Book Title","Due Date","Days Overdue"],
      ...overdueLoans.map(r=>[r.id,r.userId,r.bookTitle,toDateStr(r.dueDate),Math.ceil((new Date()-new Date(r.dueDate))/86400000)])
    ];
    const csv = rows.map(r=>r.join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="overdue_report.csv"; a.click();
  }

  function emailWeeklyReport() {
    alert(`📧 Weekly report sent to ${user.email}!\n\nReport includes:\n• ${totalBorrows} total borrows this period\n• ${overdueLoans.length} overdue books\n• ₹${fines.filter(f=>f.status==="Pending").reduce((s,f)=>s+f.amount,0)} in pending fines\n• Top book: ${topBooks[0]?.title}`);
  }

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:800}}>📊 Reports & Analytics</h2>
          <p style={{margin:0,color:"#888",fontSize:14}}>Library insights, usage trends, and statistics</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn variant="outline" style={{fontSize:13,padding:"8px 14px"}} onClick={emailWeeklyReport}>📧 Email Weekly Report</Btn>
          <Btn variant="outline" style={{fontSize:13,padding:"8px 14px"}} onClick={exportOverdueCSV}>⚠️ Overdue Report</Btn>
          <Btn variant="outline" style={{fontSize:13,padding:"8px 14px"}} onClick={exportFinesCSV}>💰 Fine Report</Btn>
          <Btn style={{fontSize:13,padding:"8px 14px"}} onClick={exportCSV}>📥 Export CSV</Btn>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
        {[
          {label:"Total Books",value:totalBooks,icon:"📚",color:"#0F6E56",sub:"in catalogue"},
          {label:"Available Now",value:availableBooks,icon:"✅",color:"#16a34a",sub:"ready to borrow"},
          {label:"Active Loans",value:activeLoans,icon:"📋",color:"#3b82f6",sub:"currently out"},
          {label:"Overdue Books",value:overdueLoans.length,icon:"⚠️",color:"#ef4444",sub:"need return"},
        ].map(k=>(
          <Card key={k.label} style={{textAlign:"center"}}>
            <div style={{fontSize:26,marginBottom:4}}>{k.icon}</div>
            <div style={{fontSize:30,fontWeight:800,color:k.color}}>{k.value}</div>
            <div style={{fontSize:13,fontWeight:600,color:"#333"}}>{k.label}</div>
            <div style={{fontSize:11,color:"#999"}}>{k.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        {/* Monthly chart */}
        <Card>
          <h3 style={{margin:"0 0 20px",fontSize:15,fontWeight:700}}>📈 Monthly Borrow Trends</h3>
          <div style={{display:"flex",alignItems:"end",gap:10,height:160}}>
            {MONTHLY_DATA.map(m=>(
              <div key={m.month} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                <div style={{fontSize:11,color:"#888",fontWeight:600}}>{m.borrows}</div>
                <div style={{width:"100%",display:"flex",gap:3,alignItems:"end",height:120}}>
                  <div style={{flex:1,background:G,borderRadius:"4px 4px 0 0",height:`${(m.borrows/maxBorrows)*100}%`,transition:"height .3s"}}/>
                  <div style={{flex:1,background:"#bfdbfe",borderRadius:"4px 4px 0 0",height:`${(m.returns/maxBorrows)*100}%`}}/>
                </div>
                <div style={{fontSize:11,color:"#666"}}>{m.month}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:16,marginTop:12,justifyContent:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}><div style={{width:12,height:12,borderRadius:3,background:G}}/>Borrows</div>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}><div style={{width:12,height:12,borderRadius:3,background:"#bfdbfe"}}/>Returns</div>
          </div>
        </Card>

        {/* Peak hours */}
        <Card>
          <h3 style={{margin:"0 0 20px",fontSize:15,fontWeight:700}}>⏰ Peak Hours</h3>
          <div style={{display:"flex",alignItems:"end",gap:4,height:160}}>
            {peakHours.map(h=>(
              <div key={h.hour} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{width:"100%",background:h.count===maxHour?"#ef4444":G+"88",borderRadius:"3px 3px 0 0",height:`${(h.count/maxHour)*120}px`,transition:"height .3s"}}/>
                <div style={{fontSize:9,color:"#666",transform:"rotate(-45deg)",marginTop:4,whiteSpace:"nowrap"}}>{h.hour}</div>
              </div>
            ))}
          </div>
          <div style={{fontSize:12,color:"#888",marginTop:24,textAlign:"center"}}>Peak: {peakHours.find(h=>h.count===maxHour)?.hour} ({maxHour} visits)</div>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        {/* Department stats */}
        <Card>
          <h3 style={{margin:"0 0 20px",fontSize:15,fontWeight:700}}>🏛️ Borrows by Department</h3>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {Object.entries(deptStats).sort((a,b)=>b[1]-a[1]).map(([dept,count])=>(
              <div key={dept}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:13,fontWeight:600}}>{dept}</span>
                  <span style={{fontSize:13,color:"#888"}}>{count}</span>
                </div>
                <div style={{background:"#f0f0f0",borderRadius:20,height:8,overflow:"hidden"}}>
                  <div style={{width:`${(count/maxDept)*100}%`,height:"100%",background:G,borderRadius:20,transition:"width .5s"}}/>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Overdue list */}
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h3 style={{margin:0,fontSize:15,fontWeight:700}}>⚠️ Overdue Books Today</h3>
            <Btn variant="outline" style={{fontSize:11,padding:"5px 10px"}} onClick={exportOverdueCSV}>Export</Btn>
          </div>
          {overdueLoans.length===0 ? (
            <div style={{color:"#aaa",fontSize:13,textAlign:"center",padding:"1.5rem"}}>✅ No overdue books!</div>
          ) : overdueLoans.slice(0,6).map(r=>(
            <div key={r.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f5f5f5",fontSize:13}}>
              <div>
                <div style={{fontWeight:600}}>{r.bookTitle}</div>
                <div style={{fontSize:11,color:"#888"}}>User: {r.userId}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{color:"#ef4444",fontWeight:700}}>{Math.ceil((new Date()-new Date(r.dueDate))/86400000)}d late</div>
                <div style={{fontSize:11,color:"#aaa"}}>₹{Math.ceil((new Date()-new Date(r.dueDate))/86400000)*5}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>🔥 Most Borrowed Books</h3>
        <div style={{display:"flex",flexDirection:"column",gap:0}}>
          {topBooks.map((book,i)=>(
            <div key={book.id} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 0",borderBottom:i<topBooks.length-1?"1px solid #f5f5f5":"none"}}>
              <div style={{width:32,height:32,borderRadius:8,background:i===0?"#f59e0b":i===1?"#94a3b8":"#cd7c32",color:"#fff",fontWeight:800,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>{i+1}</div>
              <div style={{width:36,height:44,background:book.cover,borderRadius:6,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>📖</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{book.title}</div>
                <div style={{fontSize:12,color:"#888"}}>{book.author}</div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontWeight:700,color:G,fontSize:16}}>{book.borrows}</div>
                <div style={{fontSize:11,color:"#aaa"}}>borrows</div>
              </div>
              <Stars rating={book.rating}/>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── ALL BOOKS ────────────────────────────────────────────────
function AllBooks({ user }) {
  const { books, reserveBook, waitQueue, joinQueue } = useLibrary();
  const { showToast } = useNotification();
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");
  const [sort, setSort] = useState("rating");

  const filtered = books
    .filter(b=>{
      const q = search.toLowerCase();
      return (b.title.toLowerCase().includes(q)||b.author.toLowerCase().includes(q)) && (dept==="All"||b.dept===dept);
    })
    .sort((a,b)=>sort==="rating"?b.rating-a.rating:sort==="borrows"?b.borrows-a.borrows:b.available-a.available);

  function handleReserve(book) {
    if (book.available===0) { joinQueue(book,user); showToast("Added to waitlist","info"); return; }
    reserveBook(book,user);
    sendEmail(user.email,"Reservation Confirmed",`You reserved "${book.title}"`);
    showToast(`"${book.title}" reserved!`);
  }

  return (
    <div>
      <h2 style={{margin:"0 0 20px",fontSize:22,fontWeight:800}}>📚 Browse Books</h2>
      <div style={{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"}}>
        <input style={{flex:1,minWidth:200,padding:"10px 14px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,outline:"none"}}
          placeholder="Search by title or author..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <select style={{padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,background:"#fff"}}
          value={dept} onChange={e=>setDept(e.target.value)}>{DEPTS.map(d=><option key={d}>{d}</option>)}</select>
        <select style={{padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:10,fontSize:14,background:"#fff"}}
          value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="rating">Sort: Rating</option>
          <option value="borrows">Sort: Popular</option>
          <option value="available">Sort: Available</option>
        </select>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
        {filtered.map(book=>{
          const inQueue = waitQueue[book.id]?.queue.some(q=>q.userId===user.id);
          return (
            <Card key={book.id} style={{display:"flex",flexDirection:"column",gap:10}}>
              <div style={{height:90,background:book.cover,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>📖</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:14,marginBottom:2}}>{book.title}</div>
                <div style={{fontSize:12,color:"#888",marginBottom:6}}>{book.author}</div>
                <Stars rating={book.rating}/>
                <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
                  <Badge color="#0284c7">{book.dept}</Badge>
                  {book.available>0 ? <Badge color="#16a34a">{book.available} avail</Badge> : <Badge color="#ef4444">Unavailable</Badge>}
                </div>
                <div style={{fontSize:11,color:"#aaa",marginTop:6}}>{book.borrows} total borrows</div>
              </div>
              <Btn onClick={()=>handleReserve(book)} variant={book.available===0?"outline":"primary"} style={{fontSize:13}} disabled={inQueue}>
                {inQueue?"✓ In Queue":book.available===0?"Join Waitlist":"Reserve"}
              </Btn>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────
function AdminDashboard() {
  const { books, reservations, setBookRequests } = useLibrary();
  const { users } = useAuth();
  const { fines, finePerDay, setFinePerDay, markFinePaid } = useFines();
  const { showToast } = useNotification();
  const [adminTab, setAdminTab] = useState("overview");
  const [newBook, setNewBook] = useState({title:"",author:"",dept:"Computer Science",total:3,tags:""});
  const [booksState, setBooksState] = useState(books);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [searchUser, setSearchUser] = useState("");
  const [editFineRate, setEditFineRate] = useState(finePerDay);

  const activeLoans = reservations.filter(r=>r.status==="Active");
  const overdueLoans = activeLoans.filter(r=>new Date()>new Date(r.dueDate));
  const pendingFines = fines.filter(f=>f.status==="Pending");
  const totalFineCollected = fines.filter(f=>f.status==="Paid").reduce((s,f)=>s+f.amount,0);

  function handleAddBook() {
    if (!newBook.title||!newBook.author) { showToast("Fill title and author","error"); return; }
    showToast(`"${newBook.title}" added to catalogue!`);
    setNewBook({title:"",author:"",dept:"Computer Science",total:3,tags:""});
  }

  function handleDeleteBook(bookId, title) {
    if (!confirm(`Delete "${title}"?`)) return;
    showToast(`"${title}" removed from catalogue.`);
  }

  function toggleBlock(userId, userName) {
    setBlockedUsers(prev => prev.includes(userId) ? prev.filter(id=>id!==userId) : [...prev, userId]);
    showToast(`${userName} ${blockedUsers.includes(userId)?"unblocked":"blocked"}.`);
  }

  const filteredUsers = users.filter(u=>
    u.role!=="admin" && (u.name.toLowerCase().includes(searchUser.toLowerCase())||u.email.toLowerCase().includes(searchUser.toLowerCase()))
  );

  const tabs = [
    {id:"overview",icon:"🏠",label:"Overview"},
    {id:"books",icon:"📚",label:"Manage Books"},
    {id:"users",icon:"👥",label:"User Management"},
    {id:"fines",icon:"💰",label:"Fine Management"},
  ];

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:800}}>🛡️ Admin Dashboard</h2>
          <p style={{margin:0,color:"#888",fontSize:14}}>Manage books, users, fines and library operations</p>
        </div>
        <Badge color="#7c3aed">Librarian</Badge>
      </div>

      {/* Admin tabs */}
      <div style={{display:"flex",gap:4,background:"#f5f5f5",borderRadius:12,padding:4,marginBottom:24}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setAdminTab(t.id)} style={{
            flex:1,padding:"10px",border:"none",cursor:"pointer",borderRadius:9,fontWeight:600,fontSize:13,
            background:adminTab===t.id?G:"transparent",color:adminTab===t.id?"#fff":"#555"
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* Overview */}
      {adminTab==="overview" && (
        <div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
            {[
              {label:"Total Students",value:users.filter(u=>u.role!=="admin").length,icon:"👥",color:"#3b82f6"},
              {label:"Active Loans",value:activeLoans.length,icon:"📋",color:G},
              {label:"Overdue Books",value:overdueLoans.length,icon:"⚠️",color:"#ef4444"},
              {label:"Fines Collected",value:`₹${totalFineCollected}`,icon:"💰",color:"#f59e0b"},
            ].map(k=>(
              <Card key={k.label} style={{textAlign:"center"}}>
                <div style={{fontSize:26,marginBottom:4}}>{k.icon}</div>
                <div style={{fontSize:28,fontWeight:800,color:k.color}}>{k.value}</div>
                <div style={{fontSize:13,fontWeight:600,color:"#333"}}>{k.label}</div>
              </Card>
            ))}
          </div>

          <Card>
            <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>⚠️ Overdue Loans</h3>
            {overdueLoans.length===0 ? (
              <div style={{color:"#aaa",fontSize:13,textAlign:"center",padding:"1rem"}}>✅ No overdue loans!</div>
            ) : overdueLoans.map(r=>(
              <div key={r.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0",borderBottom:"1px solid #f5f5f5"}}>
                <div>
                  <div style={{fontWeight:600,fontSize:14}}>{r.bookTitle}</div>
                  <div style={{fontSize:12,color:"#888"}}>User: {r.userId} · Due: {toDateStr(r.dueDate)}</div>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <Badge color="#ef4444">{Math.ceil((new Date()-new Date(r.dueDate))/86400000)} days late</Badge>
                  <Badge color="#ef4444">₹{Math.ceil((new Date()-new Date(r.dueDate))/86400000)*5}</Badge>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* Books Management */}
      {adminTab==="books" && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
          <Card>
            <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>➕ Add New Book</h3>
            {[
              {label:"Title *",key:"title",type:"text"},
              {label:"Author *",key:"author",type:"text"},
              {label:"Tags (comma separated)",key:"tags",type:"text"},
            ].map(f=>(
              <div key={f.key} style={{marginBottom:12}}>
                <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:4}}>{f.label}</label>
                <input type={f.type} style={{width:"100%",padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:8,fontSize:14,boxSizing:"border-box",outline:"none"}}
                  value={newBook[f.key]} onChange={e=>setNewBook(p=>({...p,[f.key]:e.target.value}))}/>
              </div>
            ))}
            <div style={{display:"flex",gap:10,marginBottom:16}}>
              <div style={{flex:1}}>
                <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:4}}>Department</label>
                <select style={{width:"100%",padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:8,fontSize:14,background:"#fff"}}
                  value={newBook.dept} onChange={e=>setNewBook(p=>({...p,dept:e.target.value}))}>
                  {DEPTS.filter(d=>d!=="All").map(d=><option key={d}>{d}</option>)}
                </select>
              </div>
              <div style={{flex:1}}>
                <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:4}}>Total Copies</label>
                <input type="number" style={{width:"100%",padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:8,fontSize:14,boxSizing:"border-box"}}
                  value={newBook.total} onChange={e=>setNewBook(p=>({...p,total:+e.target.value}))} min={1}/>
              </div>
            </div>
            <Btn style={{width:"100%"}} onClick={handleAddBook}>➕ Add to Catalogue</Btn>
          </Card>

          <Card>
            <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>📚 All Books ({books.length})</h3>
            <div style={{maxHeight:500,overflowY:"auto",display:"flex",flexDirection:"column",gap:8}}>
              {books.map(book=>(
                <div key={book.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px",background:"#f9fafb",borderRadius:8}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{book.title}</div>
                    <div style={{fontSize:11,color:"#888"}}>{book.author} · {book.available}/{book.total} avail</div>
                  </div>
                  <Btn variant="danger" style={{fontSize:11,padding:"5px 10px"}} onClick={()=>handleDeleteBook(book.id,book.title)}>🗑️</Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* User Management */}
      {adminTab==="users" && (
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h3 style={{margin:0,fontSize:15,fontWeight:700}}>👥 User Management</h3>
            <input style={{padding:"8px 12px",border:"1.5px solid #e0e0e0",borderRadius:8,fontSize:13,outline:"none",width:200}}
              placeholder="Search users..." value={searchUser} onChange={e=>setSearchUser(e.target.value)}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:0}}>
            {filteredUsers.map((u,i)=>{
              const userLoans = reservations.filter(r=>r.userId===u.id&&r.status==="Active");
              const userFines = fines.filter(f=>f.userId===u.id&&f.status==="Pending");
              const isBlocked = blockedUsers.includes(u.id);
              return (
                <div key={u.id} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 0",borderBottom:"1px solid #f5f5f5"}}>
                  <div style={{width:40,height:40,background:G,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:14,flexShrink:0}}>{u.avatar}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:14}}>{u.name}</div>
                    <div style={{fontSize:12,color:"#888"}}>{u.email} · {u.dept} · {u.year}</div>
                    <div style={{display:"flex",gap:6,marginTop:4}}>
                      <Badge color="#3b82f6">{userLoans.length} loans</Badge>
                      {userFines.length>0&&<Badge color="#ef4444">₹{userFines.reduce((s,f)=>s+f.amount,0)} fine</Badge>}
                      {isBlocked&&<Badge color="#ef4444">Blocked</Badge>}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <Btn variant={isBlocked?"warning":"danger"} style={{fontSize:12,padding:"7px 12px"}} onClick={()=>toggleBlock(u.id,u.name)}>
                      {isBlocked?"✅ Unblock":"🚫 Block"}
                    </Btn>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Fine Management */}
      {adminTab==="fines" && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
          <Card>
            <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>⚙️ Fine Settings</h3>
            <div style={{marginBottom:16}}>
              <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:6}}>Fine Per Day (₹)</label>
              <div style={{display:"flex",gap:8}}>
                <input type="number" style={{flex:1,padding:"10px",border:"1.5px solid #e0e0e0",borderRadius:8,fontSize:14}}
                  value={editFineRate} onChange={e=>setEditFineRate(+e.target.value)} min={1}/>
                <Btn style={{padding:"10px 16px"}} onClick={()=>{setFinePerDay(editFineRate);showToast(`Fine rate updated to ₹${editFineRate}/day`);}}>Save</Btn>
              </div>
              <div style={{fontSize:12,color:"#888",marginTop:6}}>Current: ₹{finePerDay}/day</div>
            </div>
            <div style={{background:"#f0fdf4",borderRadius:10,padding:"12px 16px"}}>
              <div style={{fontWeight:700,color:G,marginBottom:4}}>Fine Summary</div>
              <div style={{fontSize:13,color:"#555"}}>
                Pending: ₹{pendingFines.reduce((s,f)=>s+f.amount,0)} ({pendingFines.length} fines)<br/>
                Collected: ₹{totalFineCollected}
              </div>
            </div>
          </Card>

          <Card>
            <h3 style={{margin:"0 0 16px",fontSize:15,fontWeight:700}}>💰 Pending Fines ({pendingFines.length})</h3>
            <div style={{maxHeight:500,overflowY:"auto",display:"flex",flexDirection:"column",gap:0}}>
              {pendingFines.length===0 ? (
                <div style={{color:"#aaa",fontSize:13,textAlign:"center",padding:"2rem"}}>✅ No pending fines!</div>
              ) : pendingFines.map(fine=>(
                <div key={fine.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"1px solid #f5f5f5"}}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:13}}>{fine.bookTitle}</div>
                    <div style={{fontSize:11,color:"#888"}}>User: {fine.userId} · {fine.daysLate} days late</div>
                  </div>
                  <div style={{fontWeight:700,color:"#ef4444",fontSize:15}}>₹{fine.amount}</div>
                  <Btn style={{fontSize:11,padding:"6px 10px"}} onClick={()=>{markFinePaid(fine.id);showToast("Fine marked as paid (Cash)");}}>
                    ✓ Cash
                  </Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────
function ProfilePage({ user }) {
  const { updateUser } = useAuth();
  const { showToast } = useNotification();
  const [showFaceReg, setShowFaceReg] = useState(false);
  const [regDone, setRegDone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPwdChange, setShowPwdChange] = useState(false);
  const [avatarColor, setAvatarColor] = useState(G);

  const AVATAR_COLORS = ["#0F6E56","#7c3aed","#0284c7","#db2777","#d97706","#dc2626","#059669"];
  const YEARS = ["1st Year","2nd Year","3rd Year","4th Year","Staff","Alumni"];
  const DEPTS_EDIT = ["Computer Science","Electronics","Mathematics","Mechanical","Chemistry","Civil","General","Library"];

  const [form, setForm] = useState({
    name:     user.name,
    email:    user.email,
    dob:      user.dob || "",
    dept:     user.dept,
    year:     user.year,
    phone:    user.phone || "",
    bio:      user.bio || "",
  });

  const [pwdForm, setPwdForm] = useState({ current:"", next:"", confirm:"" });
  const [pwdError, setPwdError] = useState("");

  function handleSave() {
    if (!form.name.trim()) { showToast("Name cannot be empty", "error"); return; }
    if (!form.email.trim()) { showToast("Email cannot be empty", "error"); return; }
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(form.email)) { showToast("Enter a valid email", "error"); return; }
    updateUser({ ...form, avatarColor });
    setEditing(false);
    showToast("Profile updated successfully!");
  }

  function handleCancel() {
    setForm({ name:user.name, email:user.email, dob:user.dob||"", dept:user.dept, year:user.year, phone:user.phone||"", bio:user.bio||"" });
    setEditing(false);
  }

  function handlePwdSave() {
    setPwdError("");
    if (pwdForm.current !== user.password) { setPwdError("Current password is incorrect"); return; }
    if (pwdForm.next.length < 4) { setPwdError("New password must be at least 4 characters"); return; }
    if (pwdForm.next !== pwdForm.confirm) { setPwdError("Passwords do not match"); return; }
    updateUser({ password: pwdForm.next });
    setPwdForm({ current:"", next:"", confirm:"" });
    setShowPwdChange(false);
    showToast("Password changed successfully!");
  }

  const inp = {
    width:"100%", padding:"9px 12px", borderRadius:8, border:"1.5px solid #e2e8f0",
    fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"inherit",
    transition:"border .15s", background:"#fafafa"
  };
  const lbl = { fontSize:12, fontWeight:600, color:"#555", display:"block", marginBottom:5 };
  const row = { marginBottom:14 };

  return (
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24}}>
        <h2 style={{margin:0,fontSize:22,fontWeight:800}}>👤 Profile & Settings</h2>
        {!editing && (
          <Btn onClick={() => setEditing(true)} variant="outline" style={{display:"flex",alignItems:"center",gap:6}}>
            ✏️ Edit Profile
          </Btn>
        )}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>

        {/* ── LEFT: Profile info / edit form ── */}
        <Card>
          {/* Avatar row */}
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:20}}>
            <div style={{
              width:68,height:68,background: user.avatarColor || avatarColor,
              borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",
              color:"#fff",fontWeight:800,fontSize:24,flexShrink:0,
              boxShadow:"0 2px 8px rgba(0,0,0,.15)"
            }}>
              {user.avatar}
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,fontSize:18}}>{user.name}</div>
              <div style={{color:"#888",fontSize:13}}>{user.dept} · {user.year}</div>
              <div style={{color:"#bbb",fontSize:12}}>{user.id}</div>
            </div>
          </div>

          {editing ? (
            <>
              {/* Avatar colour picker */}
              <div style={row}>
                <span style={lbl}>Avatar Colour</span>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {AVATAR_COLORS.map(c => (
                    <div key={c} onClick={() => setAvatarColor(c)} style={{
                      width:28,height:28,borderRadius:50,background:c,cursor:"pointer",
                      border: (user.avatarColor||avatarColor)===c ? "3px solid #333" : "3px solid transparent",
                      transition:"border .1s"
                    }}/>
                  ))}
                </div>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div style={row}>
                  <label style={lbl}>Full Name *</label>
                  <input style={inp} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Your name"/>
                </div>
                <div style={row}>
                  <label style={lbl}>Email *</label>
                  <input style={inp} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="email@college.edu"/>
                </div>
                <div style={row}>
                  <label style={lbl}>Date of Birth</label>
                  <input style={inp} type="date" value={form.dob} onChange={e=>setForm(f=>({...f,dob:e.target.value}))}/>
                </div>
                <div style={row}>
                  <label style={lbl}>Phone</label>
                  <input style={inp} type="tel" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="+91 XXXXX XXXXX"/>
                </div>
                <div style={row}>
                  <label style={lbl}>Department</label>
                  <select style={{...inp,background:"#fafafa"}} value={form.dept} onChange={e=>setForm(f=>({...f,dept:e.target.value}))}>
                    {DEPTS_EDIT.map(d=><option key={d}>{d}</option>)}
                  </select>
                </div>
                <div style={row}>
                  <label style={lbl}>Year / Status</label>
                  <select style={{...inp,background:"#fafafa"}} value={form.year} onChange={e=>setForm(f=>({...f,year:e.target.value}))}>
                    {YEARS.map(y=><option key={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div style={row}>
                <label style={lbl}>Bio</label>
                <textarea style={{...inp,resize:"vertical",minHeight:60}} value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="A short bio..."/>
              </div>

              <div style={{display:"flex",gap:10,marginTop:4}}>
                <Btn onClick={handleSave} style={{flex:1}}>💾 Save Changes</Btn>
                <Btn onClick={handleCancel} variant="outline" style={{flex:1}}>Cancel</Btn>
              </div>
            </>
          ) : (
            <>
              {user.bio && (
                <div style={{fontSize:13,color:"#555",fontStyle:"italic",marginBottom:16,padding:"8px 12px",background:"#f9fafb",borderRadius:8,borderLeft:`3px solid ${G}`}}>
                  "{user.bio}"
                </div>
              )}
              {[
                ["📧 Email",    user.email],
                ["🎂 DOB",      user.dob || "—"],
                ["📞 Phone",    user.phone || "—"],
                ["🏛️ Dept",    user.dept],
                ["📅 Year",     user.year],
                ["📚 Borrowed", user.borrowHistory.length + " books"],
                ["🔑 Username", user.username],
              ].map(([label, val]) => (
                <div key={label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #f5f5f5",fontSize:14}}>
                  <span style={{color:"#666",fontWeight:500}}>{label}</span>
                  <span style={{fontWeight:600,color:"#222"}}>{val}</span>
                </div>
              ))}
            </>
          )}
        </Card>

        {/* ── RIGHT: Security + Face ID ── */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>

          {/* Change Password */}
          <Card>
            <h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700}}>🔒 Change Password</h3>
            {!showPwdChange ? (
              <>
                <p style={{fontSize:13,color:"#666",margin:"0 0 14px",lineHeight:1.6}}>
                  Keep your account secure by updating your password regularly.
                </p>
                <Btn onClick={()=>{setShowPwdChange(true);setPwdError("");}} style={{width:"100%"}} variant="outline">
                  🔑 Change Password
                </Btn>
              </>
            ) : (
              <>
                {pwdError && (
                  <div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:8,padding:"8px 12px",fontSize:13,color:"#dc2626",marginBottom:12}}>
                    ⚠️ {pwdError}
                  </div>
                )}
                <div style={row}>
                  <label style={lbl}>Current Password</label>
                  <input style={inp} type="password" value={pwdForm.current} onChange={e=>setPwdForm(p=>({...p,current:e.target.value}))} placeholder="Current password"/>
                </div>
                <div style={row}>
                  <label style={lbl}>New Password</label>
                  <input style={inp} type="password" value={pwdForm.next} onChange={e=>setPwdForm(p=>({...p,next:e.target.value}))} placeholder="New password"/>
                </div>
                <div style={{...row,marginBottom:14}}>
                  <label style={lbl}>Confirm New Password</label>
                  <input style={inp} type="password" value={pwdForm.confirm} onChange={e=>setPwdForm(p=>({...p,confirm:e.target.value}))} placeholder="Repeat new password"/>
                </div>
                <div style={{display:"flex",gap:10}}>
                  <Btn onClick={handlePwdSave} style={{flex:1}}>Update</Btn>
                  <Btn onClick={()=>{setShowPwdChange(false);setPwdError("");}} variant="outline" style={{flex:1}}>Cancel</Btn>
                </div>
              </>
            )}
          </Card>

          {/* Face ID */}
          <Card>
            <h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700}}>🔐 Face ID Login</h3>
            <p style={{fontSize:13,color:"#666",lineHeight:1.6,margin:"0 0 16px"}}>
              Register your face once and log in instantly — no password needed. Your face data is stored only on this device.
            </p>
            {regDone && (
              <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:10,padding:"10px 14px",fontSize:13,color:G,fontWeight:600,marginBottom:12}}>
                ✅ Face registered successfully!
              </div>
            )}
            {!showFaceReg ? (
              <Btn onClick={() => setShowFaceReg(true)} style={{width:"100%"}}>
                📸 {regDone ? "Update Face Registration" : "Register My Face"}
              </Btn>
            ) : (
              <FaceRecognition onSuccess={name=>{setRegDone(true);setShowFaceReg(false);}} onCancel={() => setShowFaceReg(false)} currentUser={user}/>
            )}
            <p style={{fontSize:11,color:"#bbb",marginTop:12,lineHeight:1.5}}>
              ⚠️ Requires camera permission and AI model files in <code>public/models/</code>.
            </p>
          </Card>

        </div>
      </div>
    </div>
  );
}

// ─── MAIN SHELL ───────────────────────────────────────────────
export default function App() {
  const { user, logout } = useAuth();
  const { toast, notifications, setNotifications } = useNotification();
  const [page, setPage] = useState("dashboard");
  const [showNotifs, setShowNotifs] = useState(false);
  const unread = notifications.filter(n=>!n.read).length;

  if (!user) return <LoginPage />;

  const isAdmin = user.role === "admin";

  const studentNavItems = [
    { id:"dashboard", icon:"🏠", label:"Dashboard" },
    { id:"ai",        icon:"🤖", label:"AI Books" },
    { id:"qr",        icon:"📱", label:"QR Issue" },
    { id:"analytics", icon:"📊", label:"Analytics" },
    { id:"books",     icon:"📚", label:"All Books" },
    { id:"fines",     icon:"💰", label:"My Fines" },
    { id:"profile",   icon:"👤", label:"Profile" },
  ];

  const adminNavItems = [
    { id:"admin",     icon:"🛡️", label:"Admin" },
    { id:"analytics", icon:"📊", label:"Reports" },
    { id:"books",     icon:"📚", label:"All Books" },
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  // Set admin default page
  if (isAdmin && page === "dashboard") setPage("admin");

  return (
    <div style={{minHeight:"100vh", background:"#f8fafc", fontFamily:"system-ui,sans-serif", display:"flex", flexDirection:"column"}}>
      <header style={{
        background:"#fff", borderBottom:"1px solid #e8edf2",
        padding:"0 24px", display:"flex", alignItems:"center",
        justifyContent:"space-between", height:60, position:"sticky", top:0, zIndex:100,
        boxShadow:"0 1px 4px rgba(0,0,0,.04)"
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,background:G,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📚</div>
          <div>
            <span style={{fontWeight:800,fontSize:17,color:"#111"}}>Library</span>
            <span style={{fontWeight:800,fontSize:17,color:G}}>AI</span>
          </div>
          {isAdmin && <Badge color="#7c3aed">Admin</Badge>}
        </div>

        <nav style={{display:"flex",gap:4}}>
          {navItems.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{
              padding:"7px 14px", borderRadius:8, border:"none", cursor:"pointer",
              fontWeight:600, fontSize:13, transition:"all .15s",
              background:page===n.id?G:"transparent",
              color:page===n.id?"#fff":"#555"
            }}>
              {n.icon} {n.label}
            </button>
          ))}
        </nav>

        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{position:"relative"}}>
            <button onClick={()=>{setShowNotifs(!showNotifs);setNotifications(prev=>prev.map(n=>({...n,read:true})));}}
              style={{background:"none",border:"none",cursor:"pointer",fontSize:20,position:"relative"}}>
              🔔
              {unread>0&&<span style={{position:"absolute",top:-4,right:-4,background:"#ef4444",color:"#fff",borderRadius:20,fontSize:10,fontWeight:700,padding:"1px 5px",lineHeight:"14px"}}>{unread}</span>}
            </button>
            {showNotifs && (
              <div style={{position:"absolute",right:0,top:"110%",width:280,background:"#fff",borderRadius:12,border:"1px solid #e0e0e0",boxShadow:"0 8px 30px rgba(0,0,0,.12)",zIndex:200,overflow:"hidden"}}>
                <div style={{padding:"12px 16px",borderBottom:"1px solid #f0f0f0",fontWeight:700,fontSize:14}}>Notifications</div>
                {notifications.length===0
                  ? <div style={{padding:"20px",textAlign:"center",color:"#aaa",fontSize:13}}>No notifications</div>
                  : notifications.slice(0,6).map(n=>(
                    <div key={n.id} style={{padding:"10px 16px",borderBottom:"1px solid #f8f8f8",fontSize:13}}>
                      <div style={{fontWeight:600,marginBottom:2}}>{n.title}</div>
                      <div style={{color:"#888",fontSize:12}}>{n.message}</div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:34,height:34,background:G,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:13}}>{user.avatar}</div>
            <div style={{lineHeight:1.2}}>
              <div style={{fontWeight:700,fontSize:13}}>{user.name.split(" ")[0]}</div>
              <div style={{fontSize:11,color:"#888"}}>{isAdmin?"Librarian":user.dept}</div>
            </div>
          </div>
          <Btn variant="outline" style={{padding:"7px 14px",fontSize:13}} onClick={logout}>Logout</Btn>
        </div>
      </header>

      <main style={{flex:1,padding:"28px 32px",maxWidth:1200,margin:"0 auto",width:"100%",boxSizing:"border-box"}}>
        {page==="dashboard" && <Dashboard user={user} onNavigate={setPage}/>}
        {page==="ai"        && <AIRecommendations user={user}/>}
        {page==="qr"        && <QRIssueSystem user={user}/>}
        {page==="analytics" && <AnalyticsDashboard user={user}/>}
        {page==="books"     && <AllBooks user={user}/>}
        {page==="fines"     && <FineHistoryPage user={user}/>}
        {page==="profile"   && <ProfilePage user={user}/>}
        {page==="admin"     && <AdminDashboard />}
      </main>

      <Toast toast={toast}/>
    </div>
  );
}
