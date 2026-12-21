import React from 'react'
import A from '@/components/pm/A'

export const SOCIALS = [
        { label: 'Facebook page', href: 'https://www.facebook.com/precisementorshipbd', icon: 'M232,128a104.16,104.16,0,0,1-91.55,103.26,4,4,0,0,1-4.45-4V152h24a8,8,0,0,0,8-8.53,8.17,8.17,0,0,0-8.25-7.47H136V112a16,16,0,0,1,16-16h16a8,8,0,0,0,8-8.53A8.17,8.17,0,0,0,167.73,80H152a32,32,0,0,0-32,32v24H96a8,8,0,0,0-8,8.53A8.17,8.17,0,0,0,96.27,152H120v75.28a4,4,0,0,1-4.44,4A104.15,104.15,0,0,1,24.07,124.09c2-54,45.74-97.9,99.78-100A104.12,104.12,0,0,1,232,128Z' },
        { label: 'Facebook group', href: 'https://m.facebook.com/groups/precisementorship', icon: 'M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z' },
        { label: 'YouTube', href: 'https://youtube.com/channel/UCtKBzP-PdexjyvK7xk_Lulg', icon: 'M234.33,69.52a24,24,0,0,0-14.49-16.4C185.56,39.88,131,40,128,40s-57.56-.12-91.84,13.12a24,24,0,0,0-14.49,16.4C19.08,79.5,16,97.74,16,128s3.08,48.5,5.67,58.48a24,24,0,0,0,14.49,16.41C69,215.56,120.4,216,127.34,216h1.32c6.94,0,58.37-.44,91.18-13.11a24,24,0,0,0,14.49-16.41c2.59-10,5.67-28.22,5.67-58.48S236.92,79.5,234.33,69.52Zm-73.74,65-40,28A8,8,0,0,1,108,156V100a8,8,0,0,1,12.59-6.55l40,28a8,8,0,0,1,0,13.1Z' }
      ]

export default function PmFooter() {
  const socials = SOCIALS
  return (
    <footer style={{position: "relative", overflow: "hidden", background: "#1A1030", color: "#E9E1F1", padding: "72px 0 0"}}>
      {" "}
      <div className="pm-wrap" style={{position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "0 24px"}}>
        {" "}
        <div className="pm-col" style={{display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "32px", paddingBottom: "56px", borderBottom: "1px solid rgba(233,225,241,0.16)"}}>
          {" "}
          <div style={{display: "flex", flexDirection: "column", gap: "20px", maxWidth: "520px"}}>
            {" "}
            <span style={{display: "flex", alignItems: "center", gap: "10px"}}>
              <img className="" src="/images/pm/logo-mark.png" alt="" style={{width: "46px", height: "46px", flexShrink: "0"}} />
              <span style={{display: "flex", flexDirection: "column", lineHeight: "1.05"}}>
                <span className="" style={{fontSize: "15px", fontWeight: "700", letterSpacing: "0.02em", color: "#F4A39C"}}>
                  {"Precise"}
                </span>
                <span className="" style={{fontSize: "24px", fontWeight: "800", letterSpacing: "-0.01em", color: "#FFFFFF"}}>
                  {"Mentorship"}
                </span>
              </span>
            </span>
            {" "}
            <p style={{margin: "0", fontSize: "24px", lineHeight: "1.45", color: "#FFFFFF", fontWeight: "600"}}>
              {"Your Mentor to Guide you Precisely to Achieve your Dream"}
            </p>
            {" "}
          </div>
          {" "}
          <div style={{display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start"}}>
            {" "}
            <A className="pm-bw" href="mailto:precisementorship@gmail.com" style={{display: "flex", alignItems: "center", gap: "10px", height: "52px", padding: "0 22px", borderRadius: "999px", background: "#FFFFFF", color: "#C9281E", fontWeight: "600", textDecoration: "none", overflowWrap: "anywhere"}}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M14.2 3H9.8C5.65164 3 3.57746 3 2.28873 4.31802C1 5.63604 1 7.75736 1 12C1 16.2426 1 18.364 2.28873 19.682C3.57746 21 5.65164 21 9.8 21H14.2C18.3484 21 20.4225 21 21.7113 19.682C23 18.364 23 16.2426 23 12C23 7.75736 23 5.63604 21.7113 4.31802C20.4225 3 18.3484 3 14.2 3Z" opacity=".5"></path>
                <path fill="currentColor" d="M19.1284 8.034C19.4784 7.74231 19.5257 7.22209 19.234 6.87206C18.9423 6.52204 18.4221 6.47474 18.0721 6.76643L15.6973 8.74542C14.671 9.60063 13.9585 10.1925 13.357 10.5794C12.7747 10.9539 12.3798 11.0796 12.0002 11.0796C11.6206 11.0796 11.2258 10.9539 10.6435 10.5794C10.0419 10.1925 9.32941 9.60063 8.30315 8.74542L5.92837 6.76643C5.57834 6.47474 5.05812 6.52204 4.76643 6.87206C4.47474 7.22209 4.52204 7.74231 4.87206 8.034L7.28821 10.0475C8.2632 10.86 9.05344 11.5185 9.75091 11.9671C10.4775 12.4344 11.185 12.7296 12.0002 12.7296C12.8154 12.7296 13.523 12.4344 14.2495 11.9671C14.947 11.5185 15.7372 10.86 16.7122 10.0474L19.1284 8.034Z"></path>
              </svg>
              {"precisementorship@gmail.com"}
            </A>
            {" "}
            <div style={{display: "flex", gap: "10px"}}>
              {" "}
              {(socials || []).map((s, s_i) => (
                <React.Fragment key={s_i}>
                  {" "}
                  <A href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer" style={{width: "44px", height: "44px", borderRadius: "50%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(233,225,241,0.18)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", boxSizing: "border-box"}}>
                    {" "}
                    <svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                      <path d={s.icon}></path>
                    </svg>
                  </A>
                  {" "}
                </React.Fragment>
              ))}
              {" "}
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
        <div className="pm-g4 pm-fl" style={{display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "40px", padding: "56px 0"}}>
          {" "}
          <div>
            <h2 style={{margin: "0 0 20px", fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#FFFFFF"}}>
              {"EXPLORE"}
            </h2>
            <div style={{display: "flex", flexDirection: "column", gap: "14px"}}>
              <A className="pm-ln" href="/" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"Home"}
              </A>
              <A className="pm-ln" href="/courses" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"Courses"}
              </A>
              <A className="pm-ln" href="/#why-precise" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"কেন Precise?"}
              </A>
            </div>
          </div>
          {" "}
          <div>
            <h2 style={{margin: "0 0 20px", fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#FFFFFF"}}>
              {"ACCOUNT"}
            </h2>
            <div style={{display: "flex", flexDirection: "column", gap: "14px"}}>
              <A className="pm-ln" href="/login" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"Login"}
              </A>
              <A className="pm-ln" href="/register" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"Register"}
              </A>
            </div>
          </div>
          {" "}
          <div>
            <h2 style={{margin: "0 0 20px", fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#FFFFFF"}}>
              {"POLICIES"}
            </h2>
            <div style={{display: "flex", flexDirection: "column", gap: "14px"}}>
              <A className="pm-ln" href="/refund-policy" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"Refund Policy"}
              </A>
            </div>
          </div>
          {" "}
          <div>
            <h2 style={{margin: "0 0 20px", fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#FFFFFF"}}>
              {"CONTACT"}
            </h2>
            <div style={{display: "flex", flexDirection: "column", gap: "14px"}}>
              <span>
                {"Dhaka-1000"}
              </span>
              <A className="pm-ln" href="mailto:precisementorship@gmail.com" style={{color: "#E9E1F1", textDecoration: "none", overflowWrap: "anywhere"}}>
                {"precisementorship@gmail.com"}
              </A>
            </div>
          </div>
          {" "}
        </div>
        {" "}
        <div className="pm-col" style={{display: "flex", justifyContent: "space-between", gap: "12px", padding: "24px 0", borderTop: "1px solid rgba(233,225,241,0.16)", fontSize: "14px"}}>
          {" "}
          <span>
            {`© ${new Date().getFullYear()} Precise Mentorship. All rights reserved.`}
          </span>
          {" "}
          <span>
            {"PM Academy · সঠিক পরিশ্রমে সফল আমি"}
          </span>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
      <div aria-hidden="true" className="pm-wm" style={{fontSize: "236px", lineHeight: "0.78", fontWeight: "800", letterSpacing: "-0.05em", color: "rgba(233,225,241,0.07)", textAlign: "center", whiteSpace: "nowrap", userSelect: "none", marginTop: "8px"}}>
        {"Precise"}
      </div>
      {" "}
    </footer>
  )
}
