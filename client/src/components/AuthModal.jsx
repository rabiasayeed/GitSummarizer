import { useState } from "react";
import { authenticate } from "../services/api";
import Icon from "./Icon";

export default function AuthModal({ mode, onClose, onAuthenticated, onError }) {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try { const { data } = await authenticate(mode, values); if (!data.session) { onError(data.message || "Check your email to confirm your account, then log in."); if (mode === "register") onClose(); return; } onAuthenticated({ ...data.user, session: data.session }); onClose(); }
    catch (error) { onError(error.response?.data?.message || "Authentication failed."); }
    finally { setLoading(false); }
  };
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-5 backdrop-blur-md" onClick={onClose}><form className="relative w-full max-w-[420px] rounded-2xl border border-emerald-100/20 bg-[#172522] p-8 shadow-2xl shadow-black/50" onSubmit={submit} onClick={(event) => event.stopPropagation()}><button type="button" className="absolute right-4 top-2 text-2xl text-[#8b9d95] hover:text-white" onClick={onClose}>×</button><div className="font-mono text-[11px] tracking-[2px] text-[#83bd9e]">GITSUMMARIZER ACCOUNT</div><h2 className="mb-6 mt-3 text-3xl font-semibold tracking-tight">{mode === "login" ? "Welcome back" : "Create your account"}</h2>{mode === "register" && <input required placeholder="Your name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} className="mb-3 w-full rounded-lg border border-emerald-100/20 bg-[#0f1917] px-3 py-3 text-sm text-white outline-none placeholder:text-[#71847e] focus:border-[#9ae5c2]" />}<input required type="email" placeholder="Email address" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} className="mb-3 w-full rounded-lg border border-emerald-100/20 bg-[#0f1917] px-3 py-3 text-sm text-white outline-none placeholder:text-[#71847e] focus:border-[#9ae5c2]" /><input required minLength={8} type="password" placeholder="Password (8+ characters)" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} className="mb-2 w-full rounded-lg border border-emerald-100/20 bg-[#0f1917] px-3 py-3 text-sm text-white outline-none placeholder:text-[#71847e] focus:border-[#9ae5c2]" /><button disabled={loading} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#9ae5c2] py-3 text-sm font-bold text-[#102019] transition hover:bg-[#b0f1d1] disabled:opacity-50">{loading ? <><Icon name="loader" size={17} className="animate-spin" />Please wait...</> : mode === "login" ? "Log in" : "Create account"}</button></form></div>;
}
