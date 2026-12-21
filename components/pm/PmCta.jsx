import React from 'react'
import A from '@/components/pm/A'

export default function PmCta({ top = '#FFFFFF' }) {
  return (
    <section style={{background: `linear-gradient(${top} 50%, #1A1030 50%)`, padding: "0"}}>
      {" "}
      <div className="pm-wrap" style={{maxWidth: "1200px", margin: "0 auto", padding: "0 24px"}}>
        {" "}
        <div className="pm-pad" style={{position: "relative", overflow: "hidden", backgroundColor: "#C9281E", backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)", backgroundSize: "26px 26px", borderRadius: "36px", padding: "88px 64px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "22px"}}>
          {" "}
          <span aria-hidden="true" style={{position: "absolute", left: "-110px", bottom: "-150px", width: "340px", height: "340px", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.18)"}}></span>
          {" "}
          <span aria-hidden="true" style={{position: "absolute", right: "-90px", top: "-130px", width: "320px", height: "320px", borderRadius: "50%", background: "rgba(26,16,48,0.22)"}}></span>
          {" "}
          <span aria-hidden="true" className="pm-hide-m" style={{position: "absolute", left: "9%", top: "24%", width: "72px", height: "72px", borderRadius: "20px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-10deg)", boxShadow: "0 16px 36px rgba(26,16,48,0.3)"}}>
            <img src="/images/pm/logo-mark.png" alt="" style={{width: "50px", height: "50px"}} />
          </span>
          {" "}
          <span aria-hidden="true" className="pm-hide-m" style={{position: "absolute", right: "10%", bottom: "22%", width: "64px", height: "64px", borderRadius: "18px", background: "#221638", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(8deg)", boxShadow: "0 16px 36px rgba(26,16,48,0.3)"}}>
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M14.217 3.49965C12.796 2.83345 11.2035 2.83345 9.78252 3.49965L5.48919 5.51246C6.27114 5.59683 6.98602 6.0894 7.31789 6.86377C7.80739 8.00594 7.2783 9.32867 6.13613 9.81817L5.06046 10.2792C4.52594 10.5082 4.22261 10.6406 4.01782 10.7456C4.0167 10.7619 4.01564 10.7788 4.01465 10.7962L9.78261 13.5003C11.2036 14.1665 12.7961 14.1665 14.2171 13.5003L20.9082 10.3634C22.3637 9.68105 22.3637 7.31899 20.9082 6.63664L14.217 3.49965Z"></path>
              <path fill="currentColor" d="M5.54544 8.43955C5.92616 8.27638 6.10253 7.83547 5.93936 7.45475C5.7762 7.07403 5.33529 6.89767 4.95456 7.06083L3.84318 7.53714C3.28571 7.77603 2.81328 7.97849 2.44254 8.18705C2.04805 8.40898 1.70851 8.66944 1.45419 9.05513C1.19986 9.44083 1.09421 9.85551 1.04563 10.3055C0.999964 10.7284 0.999981 11.2424 1 11.8489V14.7502C1 15.1644 1.33579 15.5002 1.75 15.5002C2.16422 15.5002 2.5 15.1644 2.5 14.7502V11.8878C2.5 11.232 2.50101 10.7995 2.53696 10.4665C2.57095 10.1517 2.63046 9.99612 2.70645 9.88087C2.78244 9.76562 2.90202 9.64964 3.178 9.49438C3.46985 9.33019 3.867 9.15889 4.46976 8.90056L5.54544 8.43955Z"></path>
              <path fill="currentColor" d="M5 11.2582L9.78261 13.5004C11.2036 14.1666 12.7961 14.1666 14.2171 13.5004L19 11.2581V16.6253C19 17.6333 18.4965 18.5771 17.6147 19.0654C16.1463 19.8786 13.796 20.9999 12 20.9999C10.204 20.9999 7.8537 19.8786 6.38533 19.0654C5.5035 18.5771 5 17.6333 5 16.6253V11.2582Z" opacity=".5"></path>
            </svg>
          </span>
          {" "}
          <span style={{position: "relative", height: "32px", padding: "0 16px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", letterSpacing: "0.06em", display: "flex", alignItems: "center"}}>
            {"YOUR NEXT CHAPTER STARTS HERE"}
          </span>
          {" "}
          <h2 className="pm-th2" style={{position: "relative", margin: "0", maxWidth: "760px", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "60px", lineHeight: "1.2", color: "#FFFFFF", fontWeight: "800"}}>
            {"স্বপ্ন তোমার। পথচলায় আমরা একসাথে।"}
          </h2>
          {" "}
          <p style={{position: "relative", margin: "0", maxWidth: "560px", fontSize: "20px", lineHeight: "1.7", color: "#FFFFFF"}}>
            {"HSC থেকে অ্যাডমিশন—সঠিক প্রস্তুতি আর অভিজ্ঞ মেন্টর।"}
          </p>
          {" "}
          <div className="pm-col" style={{position: "relative", display: "flex", gap: "12px", marginTop: "10px"}}>
            {" "}
            <A className="pm-bw" href="/register" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "56px", padding: "0 32px", borderRadius: "999px", background: "#FFFFFF", color: "#C9281E", fontSize: "18px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap"}}>
              {"Register "}
              <span aria-hidden="true">
                {"→"}
              </span>
            </A>
            {" "}
            <A className="pm-bo" href="/courses" style={{display: "flex", alignItems: "center", justifyContent: "center", height: "56px", padding: "0 32px", borderRadius: "999px", border: "1.5px solid rgba(255,255,255,0.6)", color: "#FFFFFF", fontSize: "18px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box"}}>
              {"সব কোর্স দেখো"}
            </A>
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
