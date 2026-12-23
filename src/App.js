import { useState } from "react";
import axios from "axios";

const API_URL = (process.env.REACT_APP_API_URL || "https://resume-builder-production-acd5.up.railway.app").replace(/\/+$/, "");

const fields = [
  { key: "name", label: "Full name", type: "text", placeholder: "Your name", required: true },
  { key: "email", label: "Email address", type: "email", placeholder: "you@example.com", required: true },
  { key: "phone", label: "Phone number", type: "tel", placeholder: "Optional phone number" },
  { key: "skills", label: "Skills", rows: 2, placeholder: "Languages, tools, and strengths" },
  { key: "experience", label: "Work experience", rows: 4, placeholder: "Roles, responsibilities, and measurable results" },
  { key: "education", label: "Education", rows: 2, placeholder: "Schools, degrees, and dates" },
];

const fieldStyle = {
  width: "100%", padding: "11px 13px", borderRadius: 10,
  border: "1px solid #d7deea", fontSize: 14, fontFamily: "inherit",
  boxSizing: "border-box", color: "#1a202c", background: "#fff",
};

export default function App() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", skills: "", experience: "", education: "" });
  const [resume, setResume] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const generateResume = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResume("");
    const prompt = `Create a professional resume using only the details below. Do not invent information.\n\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nSkills: ${form.skills}\nExperience: ${form.experience}\nEducation: ${form.education}`;

    try {
      const response = await axios.post(`${API_URL}/generate`, {
        messages: [{ role: "user", content: prompt }],
      }, { timeout: 35_000 });
      const content = response.data?.content?.[0]?.text;
      if (typeof content !== "string" || !content.trim()) {
        throw new Error("The server returned an empty resume. Please try again.");
      }
      setResume(content.trim());
    } catch (requestError) {
      setError(requestError.response?.data?.error || requestError.message || "Resume generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(135deg, #101827 0%, #202d4e 100%)", padding: "40px 20px", fontFamily: "'Segoe UI', sans-serif" }}>
      <header style={{ textAlign: "center", margin: "0 auto 32px", maxWidth: 760 }}>
        <h1 style={{ color: "white", fontSize: "clamp(2rem, 6vw, 2.8rem)", margin: 0, fontWeight: 800, letterSpacing: -1 }}>AI Resume Builder</h1>
        <p style={{ color: "rgba(255,255,255,0.82)", fontSize: 17 }}>Create a clear first draft from your real experience.</p>
      </header>

      <div style={{ maxWidth: 1040, margin: "0 auto", display: "grid", gridTemplateColumns: resume ? "repeat(auto-fit, minmax(min(100%, 400px), 1fr))" : "1fr", gap: 24, alignItems: "start" }}>
        <form onSubmit={generateResume} style={{ background: "white", borderRadius: 18, padding: "clamp(20px, 4vw, 34px)", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
          <h2 style={{ margin: "0 0 22px", color: "#243247", fontSize: 22 }}>Your details</h2>
          {fields.map(({ key, label, rows, type, placeholder, required }) => (
            <div key={key} style={{ marginBottom: 17 }}>
              <label htmlFor={key} style={{ display: "block", fontWeight: 650, color: "#34445a", marginBottom: 6, fontSize: 14 }}>{label}</label>
              {rows ? (
                <textarea id={key} name={key} value={form[key]} onChange={handleChange} placeholder={placeholder} rows={rows} style={{ ...fieldStyle, resize: "vertical" }} />
              ) : (
                <input id={key} name={key} type={type} value={form[key]} onChange={handleChange} placeholder={placeholder} required={required} autoComplete={key === "name" ? "name" : key === "email" ? "email" : "tel"} style={fieldStyle} />
              )}
            </div>
          ))}
          <p style={{ color: "#526174", fontSize: 12, lineHeight: 1.5 }}>Your details are sent to the configured AI provider to generate the draft. Review the result for accuracy before using it.</p>
          {error && <p role="alert" style={{ color: "#a42323", background: "#fff1f0", padding: 12, borderRadius: 8 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: 14, background: loading ? "#8491a5" : "linear-gradient(135deg, #0f3460, #533483)", color: "white", border: 0, borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: loading ? "wait" : "pointer" }}>
            {loading ? "Generating…" : "Generate resume"}
          </button>
        </form>

        {resume && (
          <section aria-labelledby="resume-heading" style={{ background: "white", borderRadius: 18, padding: "clamp(20px, 4vw, 34px)", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <h2 id="resume-heading" style={{ margin: 0, color: "#243247", fontSize: 22 }}>Resume draft</h2>
              <button type="button" onClick={() => window.print()} style={{ padding: "8px 14px", background: "#20855b", color: "white", border: 0, borderRadius: 8, fontWeight: 650, cursor: "pointer" }}>Print / Save PDF</button>
            </div>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.7, fontSize: 14, color: "#2d3748", background: "#f7fafc", padding: 18, borderRadius: 10 }}>{resume}</pre>
          </section>
        )}
      </div>
      <footer style={{ textAlign: "center", color: "rgba(255,255,255,0.65)", marginTop: 36, fontSize: 13 }}>AI Resume Builder · 2026</footer>
    </main>
  );
}
