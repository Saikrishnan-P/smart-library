import { useState, useRef, useEffect } from "react";
import * as faceapi from "face-api.js";

// ─────────────────────────────────────────────────────────────────────────────
// Multi-face recognition — takes 5 samples per person for better accuracy
// All descriptors averaged into one 128-value vector per person
// ─────────────────────────────────────────────────────────────────────────────

const MODEL_URL       = "/models";
const MATCH_THRESHOLD = 0.50;   // strict but fair — all faces use same model now
const STORAGE_KEY     = "libraryai_face_v2"; // NEW key — avoids old incompatible data
const G               = "#0F6E56";
const SAMPLES_NEEDED  = 5;      // capture 5 frames and average them per person

const DET_OPTIONS = new faceapi.TinyFaceDetectorOptions({
  inputSize: 224,
  scoreThreshold: 0.4,
});

// ── Storage helpers ──────────────────────────────────────────────────────────

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw).map(d => ({
      label: d.label,
      descriptor: new Float32Array(d.descriptor),
    }));
  } catch { return []; }
}

function saveDescriptor(label, descriptor) {
  const rest    = loadStored().filter(d => d.label !== label);
  const updated = [...rest, { label, descriptor: Array.from(descriptor) }];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

function deleteDescriptor(label) {
  const rest = loadStored().filter(d => d.label !== label);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(
    rest.map(d => ({ label: d.label, descriptor: Array.from(d.descriptor) }))
  ));
}

// Average multiple Float32Arrays into one
function averageDescriptors(descriptors) {
  const len = descriptors[0].length;
  const avg = new Float32Array(len);
  for (const d of descriptors) {
    for (let i = 0; i < len; i++) avg[i] += d[i];
  }
  for (let i = 0; i < len; i++) avg[i] /= descriptors.length;
  return avg;
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Component ────────────────────────────────────────────────────────────────

export default function FaceRecognition({ onSuccess, onCancel }) {
  const videoRef   = useRef(null);
  const streamRef  = useRef(null);
  const scanRef    = useRef(null);
  const mountedRef = useRef(true);

  const [phase,        setPhase]        = useState("loading");
  const [message,      setMessage]      = useState("Loading face models…");
  const [loadPct,      setLoadPct]      = useState(0);
  const [registerName, setRegisterName] = useState("");
  const [registered,   setRegistered]   = useState([]);
  const [matchedName,  setMatchedName]  = useState("");

  // ── Load models ──────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    async function init() {
      try {
        setLoadPct(10);
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        if (!mountedRef.current) return;
        setLoadPct(50);
        await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
        if (!mountedRef.current) return;
        setLoadPct(85);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        if (!mountedRef.current) return;
        setLoadPct(100);
        await startCamera();
      } catch (err) {
        console.error("Model load error:", err);
        if (mountedRef.current) {
          setPhase("failed");
          setMessage("Could not load face models. Check /public/models/ folder.");
        }
      }
    }
    init();
    return () => {
      mountedRef.current = false;
      stopScan();
      stopCamera();
    };
  }, []);

  // ── Camera ───────────────────────────────────────────────────────────
  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
      });
      if (!mountedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      refreshRegistered();
      setPhase("home");
      setMessage("");
    } catch (err) {
      console.error("Camera error:", err);
      if (mountedRef.current) {
        setPhase("failed");
        setMessage("Camera access denied. Please allow camera permission and refresh.");
      }
    }
  }

  function stopCamera() { streamRef.current?.getTracks().forEach(t => t.stop()); }
  function stopScan()   { if (scanRef.current) { clearInterval(scanRef.current); scanRef.current = null; } }
  function refreshRegistered() { setRegistered(loadStored().map(d => d.label)); }

  // ── Detect one frame ─────────────────────────────────────────────────
  async function detectOnce() {
    if (!videoRef.current || videoRef.current.readyState < 2) return null;
    try {
      return await faceapi
        .detectSingleFace(videoRef.current, DET_OPTIONS)
        .withFaceLandmarks(true)
        .withFaceDescriptor();
    } catch { return null; }
  }

  // ── Register: collect SAMPLES_NEEDED frames, average them ────────────
  async function handleRegister() {
    const name = registerName.trim();
    if (!name) { setMessage("Please enter a name first."); return; }

    setPhase("registering");
    const samples = [];

    for (let attempt = 0; attempt < 30 && samples.length < SAMPLES_NEEDED; attempt++) {
      await delay(300);
      if (!mountedRef.current) return;

      setMessage(`📸 Capturing sample ${samples.length + 1} of ${SAMPLES_NEEDED} for "${name}"… hold still`);

      const det = await detectOnce();
      if (det) {
        samples.push(det.descriptor);
      } else {
        setMessage(`Looking for face… (${attempt + 1}) — face the camera in good light`);
      }
    }

    if (!mountedRef.current) return;

    if (samples.length < SAMPLES_NEEDED) {
      setPhase("home");
      setMessage(`❌ Only got ${samples.length}/${SAMPLES_NEEDED} samples. Try better lighting.`);
      return;
    }

    // Average all samples → one stable descriptor
    const avgDescriptor = averageDescriptors(samples);
    saveDescriptor(name, avgDescriptor);
    refreshRegistered();
    setRegisterName("");
    setPhase("home");
    setMessage(`✅ "${name}" registered with ${SAMPLES_NEEDED} samples!`);
  }

  // ── Scan: collect 3 frames, find best match across all ───────────────
  function handleScan() {
    const stored = loadStored();
    if (stored.length === 0) {
      setMessage("No faces registered yet. Register a face first.");
      return;
    }

    setPhase("scanning");
    setMessage("Scanning… hold still");
    stopScan();

    let frames = [];
    let noFaceCount = 0;

    scanRef.current = setInterval(async () => {
      if (!mountedRef.current) { stopScan(); return; }

      const det = await detectOnce();

      if (!det) {
        noFaceCount++;
        setMessage(`Looking for face… (${noFaceCount}) — ensure face is visible`);
        if (noFaceCount >= 18) {
          stopScan();
          setPhase("failed");
          setMessage("Could not detect a face. Check lighting and camera angle.");
        }
        return;
      }

      // Collect up to 3 frames for stable matching
      frames.push(det.descriptor);
      setMessage(`Got ${frames.length}/3 frames…`);

      if (frames.length < 3) return;

      stopScan();

      // Average the 3 scan frames
      const scanDescriptor = averageDescriptors(frames);

      // Compare against every stored person
      const allStored = loadStored();
      let bestLabel = null;
      let bestDist  = Infinity;

      for (const item of allStored) {
        // Safety check — both must be 128-dim
        if (item.descriptor.length !== scanDescriptor.length) {
          console.warn(`Skipping "${item.label}" — descriptor length mismatch (${item.descriptor.length} vs ${scanDescriptor.length}). Please re-register this person.`);
          continue;
        }
        const dist = faceapi.euclideanDistance(scanDescriptor, item.descriptor);
        console.log(`Distance to "${item.label}": ${dist.toFixed(4)}`);
        if (dist < bestDist) { bestDist = dist; bestLabel = item.label; }
      }

      const confidence = Math.max(0, Math.round((1 - bestDist / 0.6) * 100));

      if (bestLabel && bestDist <= MATCH_THRESHOLD) {
        setMatchedName(bestLabel);
        setPhase("matched");
        setMessage(`✅ Matched: ${bestLabel} (${confidence}% confidence)`);
        setTimeout(() => onSuccess(bestLabel), 1000);
      } else {
        setPhase("failed");
        setMessage(
          bestLabel
            ? `Not recognised. Closest: "${bestLabel}" (dist: ${bestDist.toFixed(3)}, need ≤${MATCH_THRESHOLD}). Try again or re-register.`
            : "No compatible faces found. Re-register all faces (old data may be incompatible)."
        );
      }
    }, 350);
  }

  // ── Delete ────────────────────────────────────────────────────────────
  function handleDelete(label) {
    if (!window.confirm(`Remove face for "${label}"?`)) return;
    deleteDescriptor(label);
    refreshRegistered();
    setMessage(`"${label}" removed.`);
  }

  function handleRetry() { stopScan(); setPhase("home"); setMessage(""); }

  // ── Styles ────────────────────────────────────────────────────────────
  const borderColor = phase==="matched" ? G : phase==="failed" ? "#ef4444" : phase==="scanning" ? "#f59e0b" : "#2a3f35";
  const showVideo   = phase !== "loading";

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12, width:"100%" }}>

      {/* Camera box */}
      <div style={{
        width:"100%", height:190, background:"#0a0f0d", borderRadius:14,
        position:"relative", overflow:"hidden",
        border:`2px solid ${borderColor}`, transition:"border-color .3s"
      }}>
        <video ref={videoRef} style={{
          width:"100%", height:"100%", objectFit:"cover",
          display: showVideo ? "block" : "none", transform:"scaleX(-1)"
        }} muted playsInline />

        {/* Loading bar */}
        {phase==="loading" && (
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10, padding:20 }}>
            <div style={{ fontSize:28 }}>🤖</div>
            <div style={{ width:"100%", height:5, background:"#1a2e25", borderRadius:3, overflow:"hidden" }}>
              <div style={{ width:`${loadPct}%`, height:"100%", background:G, borderRadius:3, transition:"width .4s" }}/>
            </div>
            <div style={{ color:"#6ee7b7", fontSize:11, textAlign:"center" }}>
              {loadPct<50?"Loading detector…":loadPct<85?"Loading landmarks…":loadPct<100?"Loading recognition…":"Starting camera…"}
            </div>
          </div>
        )}

        {/* Scanning / registering ring */}
        {(phase==="scanning"||phase==="registering") && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
            <div style={{
              width:90, height:120,
              border:`2px dashed ${phase==="scanning"?"#f59e0b":G}`,
              borderRadius:"50%", opacity:.8, animation:"spin 1.8s linear infinite"
            }}/>
          </div>
        )}

        {/* Matched overlay */}
        {phase==="matched" && (
          <div style={{ position:"absolute", inset:0, background:"rgba(15,110,86,.3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="56" height="56" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill={G} opacity=".9"/>
              <polyline points="18,32 27,42 46,22" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}

        {/* Failed overlay */}
        {phase==="failed" && (
          <div style={{ position:"absolute", inset:0, background:"rgba(239,68,68,.18)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:40 }}>❌</div>
        )}

        {/* Corner brackets */}
        {showVideo && [{top:8,left:8},{top:8,right:8},{bottom:8,left:8},{bottom:8,right:8}].map((pos,i)=>(
          <div key={i} style={{
            position:"absolute", width:16, height:16,
            borderTop:    pos.top    != null ? `2px solid ${G}` : "none",
            borderBottom: pos.bottom != null ? `2px solid ${G}` : "none",
            borderLeft:   pos.left   != null ? `2px solid ${G}` : "none",
            borderRight:  pos.right  != null ? `2px solid ${G}` : "none",
            ...pos
          }}/>
        ))}

        {/* Status chip */}
        {showVideo && (
          <div style={{
            position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)",
            background:"rgba(0,0,0,.6)", padding:"3px 10px", borderRadius:20,
            fontSize:10, fontWeight:700, letterSpacing:".8px", textTransform:"uppercase", whiteSpace:"nowrap",
            color: phase==="matched"?"#6ee7b7":phase==="failed"?"#fca5a5":phase==="scanning"?"#fcd34d":"#6ee7b7"
          }}>
            {phase==="home"        && (registered.length>0 ? `${registered.length} face(s) registered` : "No faces registered")}
            {phase==="scanning"    && "Scanning…"}
            {phase==="registering" && "Capturing samples…"}
            {phase==="matched"     && `✓ ${matchedName}`}
            {phase==="failed"      && "Not recognised"}
          </div>
        )}
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>

      {/* Status message */}
      {message !== "" && (
        <div style={{
          width:"100%", padding:"8px 12px", borderRadius:8, fontSize:12,
          background: phase==="matched"?"#f0fdf4":phase==="failed"?"#fef2f2":"#f8fafc",
          color: phase==="matched"?G:phase==="failed"?"#ef4444":"#555",
          border:`1px solid ${phase==="matched"?"#bbf7d0":phase==="failed"?"#fecaca":"#e0e0e0"}`,
          textAlign:"center", lineHeight:1.5
        }}>{message}</div>
      )}

      {/* HOME view */}
      {(phase==="home"||phase==="registering") && (<>

        {/* Scan button */}
        {registered.length > 0 && (
          <button onClick={handleScan} disabled={phase==="registering"} style={{
            width:"100%", padding:"11px", background:G, color:"#fff",
            border:"none", borderRadius:10, fontWeight:700, fontSize:14,
            cursor:phase==="registering"?"not-allowed":"pointer", opacity:phase==="registering"?0.6:1
          }}>🔍 Scan My Face to Login</button>
        )}

        {/* Register form */}
        <div style={{ width:"100%", background:"#f8fafc", border:"1px solid #e0e0e0", borderRadius:10, padding:"10px 12px" }}>
          <div style={{ fontSize:12, fontWeight:700, color:"#555", marginBottom:8 }}>➕ Register New Face</div>
          <div style={{ fontSize:11, color:"#888", marginBottom:8 }}>
            Will capture {SAMPLES_NEEDED} samples for accuracy. Stay still for ~3 seconds.
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <input
              style={{ flex:1, padding:"9px 12px", border:"1.5px solid #e0e0e0", borderRadius:8, fontSize:13, outline:"none" }}
              placeholder="Enter full name"
              value={registerName}
              onChange={e=>setRegisterName(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleRegister()}
              disabled={phase==="registering"}
            />
            <button onClick={handleRegister} disabled={phase==="registering"} style={{
              padding:"9px 14px", background:G, color:"#fff", border:"none",
              borderRadius:8, fontWeight:700, fontSize:13, whiteSpace:"nowrap",
              cursor:phase==="registering"?"not-allowed":"pointer", opacity:phase==="registering"?0.6:1
            }}>
              {phase==="registering"?"Capturing…":"📸 Register"}
            </button>
          </div>
        </div>

        {/* Registered faces */}
        {registered.length > 0 && (
          <div style={{ width:"100%", background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:10, padding:"10px 12px" }}>
            <div style={{ fontSize:12, fontWeight:700, color:G, marginBottom:8 }}>👥 Registered Faces ({registered.length})</div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {registered.map(name=>(
                <div key={name} style={{
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  background:"#fff", borderRadius:8, padding:"7px 10px", border:"1px solid #d1fae5"
                }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{
                      width:28, height:28, background:G, borderRadius:"50%",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      color:"#fff", fontWeight:700, fontSize:11
                    }}>
                      {name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
                    </div>
                    <span style={{ fontSize:13, fontWeight:600 }}>{name}</span>
                  </div>
                  <button onClick={()=>handleDelete(name)} style={{
                    background:"none", border:"none", cursor:"pointer",
                    fontSize:14, color:"#ef4444", padding:"2px 6px"
                  }} title="Remove">🗑</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {registered.length===0 && (
          <div style={{
            width:"100%", padding:"10px", background:"#fffbeb", border:"1px solid #fde68a",
            borderRadius:8, fontSize:12, color:"#92400e", textAlign:"center"
          }}>
            ⚠️ No faces registered. Enter a name above and register your face first.
          </div>
        )}
      </>)}

      {/* FAILED view */}
      {phase==="failed" && (
        <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:8 }}>
          <button onClick={handleScan} style={{
            width:"100%", padding:"11px", background:G, color:"#fff",
            border:"none", borderRadius:10, fontWeight:700, fontSize:14, cursor:"pointer"
          }}>🔄 Try Again</button>
          <button onClick={handleRetry} style={{
            width:"100%", padding:"9px", background:"#fff", color:"#555",
            border:"1px solid #ddd", borderRadius:10, fontWeight:600, fontSize:13, cursor:"pointer"
          }}>← Back</button>
        </div>
      )}

      <button onClick={onCancel} style={{ background:"none", border:"none", color:"#888", cursor:"pointer", fontSize:13 }}>
        Use password instead
      </button>
    </div>
  );
}
