import React from 'react'
import A from '@/components/pm/A'

export default function HomeWhy() {
  return (
    <section id="why-precise" className="pm-sec" style={{padding: "96px 0"}}>
      {" "}
      <div className="pm-wrap" style={{maxWidth: "1200px", margin: "0 auto", padding: "0 24px"}}>
        {" "}
        <div className="pm-split pm-pad" style={{position: "relative", overflow: "hidden", borderRadius: "36px", background: "#1A1030", color: "#FFFFFF", padding: "64px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "56px", alignItems: "center"}}>
          {" "}
          <span aria-hidden="true" style={{position: "absolute", left: "-120px", bottom: "-160px", width: "380px", height: "380px", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.10)"}}></span>
          {" "}
          <div style={{position: "relative", display: "flex", flexDirection: "column", gap: "18px"}}>
            {" "}
            <span style={{fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#F4A39C"}}>
              {"কেন PRECISE?"}
            </span>
            {" "}
            <p className="pm-eq" aria-label="0 গুণ 100 সমান 0" style={{margin: "0", fontSize: "92px", lineHeight: "1", fontWeight: "800", letterSpacing: "-0.04em", whiteSpace: "nowrap"}}>
              {"0 "}
              <span style={{color: "#F4A39C"}}>
                {"×"}
              </span>
              {" 100 = "}
              <span style={{color: "#F4A39C"}}>
                {"0"}
              </span>
            </p>
            {" "}
            <p style={{margin: "0", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "32px", lineHeight: "1.35"}}>
              {"শুরু করো তোমার জার্নি এখনি"}
            </p>
            {" "}
            <div className="pm-col" style={{display: "flex", gap: "12px", marginTop: "8px"}}>
              {" "}
              <A className="pm-bp" href="/register" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "52px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#C9281E", color: "#FFFFFF", border: "none", cursor: "pointer", fontFamily: "Inter, LiPurno, sans-serif"}}>
                {"জার্নি শুরু করো "}
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 12H20M14 18L20 12L14 6"></path>
                </svg>
              </A>
              {" "}
              <A className="pm-bo" href="https://m.facebook.com/groups/precisementorship" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "52px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.4)"}}>
                {"See more"}
              </A>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div style={{position: "relative", display: "flex", flexDirection: "column", gap: "14px"}}>
            {" "}
            <p style={{margin: "0", padding: "18px 20px", borderRadius: "20px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "17px", lineHeight: "1.75", color: "#E9E1F1"}}>
              {"ঢাকা থেকে পঞ্চগড়ের বাসের স্পীড কত বাড়ালে আমরা কক্সবাজার পৌছাতে পারব বলো ত? 0 এর সাথে কত গুণ করলে 100 হবে বলো ত?"}
            </p>
            <p style={{margin: "0", padding: "18px 20px", borderRadius: "20px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "17px", lineHeight: "1.75", color: "#E9E1F1"}}>
              {"তুমি যদি রাইট ট্র‍্যাকে না থাকো তোমার পরিশ্রম যতগুণ ই বাড়াও 0×100=0 আসে।"}
            </p>
            <p style={{margin: "0", padding: "18px 20px", borderRadius: "20px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "17px", lineHeight: "1.75", color: "#E9E1F1"}}>
              {"স্বপ্নযোদ্ধাদের রাইট ট্র‍্যাকে নিয়ে এসে প্রিসাইজলি প্রিপারেশন এ নিয়ে এসে, জার্নি জুড়ে মেন্টরশীপ এর মধ্যে রেখে আমরা একসাথে তৈরী করেছি…"}
            </p>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
    </section>
  )
}
