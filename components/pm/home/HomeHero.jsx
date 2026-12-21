import React from 'react'
import A from '@/components/pm/A'

export default function HomeHero() {
  return (
    <section className="pm-sec pm-hero" style={{position: "relative", overflow: "hidden", marginTop: "-84px", padding: "156px 0 96px", backgroundColor: "#FFFFFF", backgroundImage: "radial-gradient(rgba(34,22,56,0.10) 1px, transparent 1px)", backgroundSize: "28px 28px"}}>
      {" "}
      <div className="pm-wrap" style={{position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "0 24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center"}}>
        {" "}
        <span style={{display: "flex", alignItems: "center", gap: "10px", padding: "5px 14px 5px 5px", borderRadius: "999px", background: "#FFFFFF", border: "1px solid #E9E1F1", color: "#221638", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 14px rgba(34,22,56,0.08)"}}>
          <span style={{height: "26px", padding: "0 10px", borderRadius: "999px", background: "#C9281E", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center"}}>
            {"PM Academy"}
          </span>
          {"সঠিক পরিশ্রমে সফল আমি"}
        </span>
        {" "}
        <h1 className="pm-td" style={{margin: "28px 0 0", maxWidth: "960px", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "76px", lineHeight: "1.2", fontWeight: "800"}}>
          {"স্বপ্ন তোমার।"}
          <br />
          <span style={{color: "#C9281E"}}>
            {"পথচলায় আমরা একসাথে।"}
          </span>
        </h1>
        {" "}
        <p style={{margin: "28px 0 0", maxWidth: "640px", fontSize: "20px", lineHeight: "1.7", color: "#5C5668"}}>
          {"HSC থেকে অ্যাডমিশন—সঠিক প্রস্তুতি, অভিজ্ঞ মেন্টর আর নিজের লক্ষ্যে এগিয়ে যাওয়ার আত্মবিশ্বাস।"}
        </p>
        {" "}
        <div className="pm-col" style={{margin: "36px 0 0", display: "flex", gap: "12px"}}>
          {" "}
          <A className="pm-bp" href="/courses" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "56px", padding: "0 30px", borderRadius: "999px", fontSize: "18px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#C9281E", color: "#FFFFFF", border: "none", cursor: "pointer", fontFamily: "Inter, LiPurno, sans-serif"}}>
            {"তোমার কোর্স খুঁজে নাও "}
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 12H20M14 18L20 12L14 6"></path>
            </svg>
          </A>
          {" "}
          <A className="pm-bw" href="#why-precise" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "56px", padding: "0 30px", borderRadius: "999px", fontSize: "18px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#FFFFFF", color: "#C9281E", border: "1.5px solid #E9E1F1"}}>
            {"কেন Precise?"}
          </A>
          {" "}
        </div>
        {" "}
        <div style={{margin: "22px 0 0", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "8px"}}>
          {" "}
          <span style={{fontSize: "14px", color: "#5C5668", marginRight: "4px"}}>
            {"তোমার ব্যাচ বেছে নাও:"}
          </span>
          <A className="pm-chip" href="/courses?batch=25" style={{display: "flex", alignItems: "center", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #ECE8F1", background: "#FFFFFF", color: "#221638", fontSize: "15px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap"}}>
            {"HSC 25"}
          </A>
          <A className="pm-chip" href="/courses?batch=26" style={{display: "flex", alignItems: "center", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #ECE8F1", background: "#FFFFFF", color: "#221638", fontSize: "15px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap"}}>
            {"HSC 26"}
          </A>
          <A className="pm-chip" href="/courses?batch=27" style={{display: "flex", alignItems: "center", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #ECE8F1", background: "#FFFFFF", color: "#221638", fontSize: "15px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap"}}>
            {"HSC 27"}
          </A>
          <A className="pm-chip" href="/courses?batch=28" style={{display: "flex", alignItems: "center", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #ECE8F1", background: "#FFFFFF", color: "#221638", fontSize: "15px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap"}}>
            {"HSC 28"}
          </A>
          <A className="pm-chip" href="/courses?batch=other" style={{display: "flex", alignItems: "center", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #ECE8F1", background: "#FFFFFF", color: "#221638", fontSize: "15px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap"}}>
            {"অন্যান্য কোর্স"}
          </A>
          {" "}
        </div>
        {" "}
        <div style={{position: "relative", width: "100%", maxWidth: "1080px", margin: "72px 0 0"}}>
          {" "}
          <div aria-hidden="true" style={{background: "#FFFFFF", border: "1px solid #E9E1F1", borderRadius: "28px", overflow: "hidden", boxShadow: "0 30px 80px rgba(34,22,56,0.16)", textAlign: "left"}}>
            {" "}
            <div style={{height: "48px", display: "flex", alignItems: "center", gap: "8px", padding: "0 20px", borderBottom: "1px solid #ECE8F1", background: "#FAF8FC"}}>
              {" "}
              <span style={{width: "11px", height: "11px", borderRadius: "50%", background: "#ECE8F1"}}></span>
              <span style={{width: "11px", height: "11px", borderRadius: "50%", background: "#ECE8F1"}}></span>
              <span style={{width: "11px", height: "11px", borderRadius: "50%", background: "#ECE8F1"}}></span>
              {" "}
              <span style={{margin: "0 auto", height: "28px", padding: "0 18px", borderRadius: "999px", background: "#FFFFFF", border: "1px solid #ECE8F1", fontSize: "13px", color: "#5C5668", display: "flex", alignItems: "center"}}>
                {"precisementorship.com"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="pm-g3" style={{display: "grid", gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 1fr) minmax(0, 0.85fr)", gap: "20px", padding: "24px", background: "#F5F1F9"}}>
              {" "}
              <div style={{background: "#FFFFFF", border: "1px solid #ECE8F1", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px"}}>
                {" "}
                <div style={{position: "relative", height: "170px", borderRadius: "14px", background: "radial-gradient(120% 120% at 0% 0%, #6A4C93 0%, #2E1F4A 55%, #1A1030 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF"}}>
                  {" "}
                  <span style={{width: "58px", height: "58px", borderRadius: "50%", background: "#FFFFFF", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(0,0,0,0.25)"}}>
                    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" d="M20.4086 9.35258C22.5305 10.5065 22.5305 13.4935 20.4086 14.6474L7.59662 21.6145C5.53435 22.736 3 21.2763 3 18.9671L3 5.0329C3 2.72368 5.53435 1.26402 7.59661 2.38548L20.4086 9.35258Z"></path>
                    </svg>
                  </span>
                  {" "}
                  <span style={{position: "absolute", left: "14px", top: "12px", height: "26px", padding: "0 10px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", fontSize: "12px", fontWeight: "700", display: "flex", alignItems: "center"}}>
                    {"Video tutorial"}
                  </span>
                  {" "}
                  <span style={{position: "absolute", left: "14px", right: "14px", bottom: "14px", height: "5px", borderRadius: "4px", background: "rgba(255,255,255,0.25)"}}>
                    <span style={{display: "block", width: "42%", height: "5px", borderRadius: "4px", background: "#EC3C31"}}></span>
                  </span>
                  {" "}
                </div>
                {" "}
                <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                  <span style={{flexShrink: "0", width: "30px", height: "30px", borderRadius: "10px", background: "#DCFCE7", color: "#15803D", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" fillRule="evenodd" d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM16.0303 8.96967C16.3232 9.26256 16.3232 9.73744 16.0303 10.0303L11.0303 15.0303C10.7374 15.3232 10.2626 15.3232 9.96967 15.0303L7.96967 13.0303C7.67678 12.7374 7.67678 12.2626 7.96967 11.9697C8.26256 11.6768 8.73744 11.6768 9.03033 11.9697L10.5 13.4393L12.7348 11.2045L14.9697 8.96967C15.2626 8.67678 15.7374 8.67678 16.0303 8.96967Z" clipRule="evenodd"></path>
                    </svg>
                  </span>
                  <span style={{flex: "1", display: "flex", flexDirection: "column", gap: "6px"}}>
                    <span style={{height: "9px", width: "70%", borderRadius: "6px", background: "#E9E1F1"}}></span>
                    <span style={{height: "7px", width: "40%", borderRadius: "6px", background: "#EFEAF4"}}></span>
                  </span>
                </div>
                <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                  <span style={{flexShrink: "0", width: "30px", height: "30px", borderRadius: "10px", background: "#F5F1F9", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" d="M20.4086 9.35258C22.5305 10.5065 22.5305 13.4935 20.4086 14.6474L7.59662 21.6145C5.53435 22.736 3 21.2763 3 18.9671L3 5.0329C3 2.72368 5.53435 1.26402 7.59661 2.38548L20.4086 9.35258Z"></path>
                    </svg>
                  </span>
                  <span style={{flex: "1", display: "flex", flexDirection: "column", gap: "6px"}}>
                    <span style={{height: "9px", width: "82%", borderRadius: "6px", background: "#E9E1F1"}}></span>
                    <span style={{height: "7px", width: "52%", borderRadius: "6px", background: "#EFEAF4"}}></span>
                  </span>
                </div>
                {" "}
              </div>
              {" "}
              <div className="pm-hide-m" style={{background: "#FFFFFF", border: "1px solid #ECE8F1", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px"}}>
                {" "}
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                  <span style={{fontSize: "14px", fontWeight: "700", color: "#221638"}}>
                    {"Quiz"}
                  </span>
                  <span style={{height: "26px", padding: "0 10px", borderRadius: "999px", background: "#F5F1F9", color: "#C9281E", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", gap: "4px"}}>
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" d="M12 22C16.9706 22 21 17.9706 21 13C21 8.02944 16.9706 4 12 4C7.02944 4 3 8.02944 3 13C3 17.9706 7.02944 22 12 22Z" opacity=".5"></path>
                      <path fill="currentColor" d="M12 8.25C12.4142 8.25 12.75 8.58579 12.75 9V13C12.75 13.4142 12.4142 13.75 12 13.75C11.5858 13.75 11.25 13.4142 11.25 13V9C11.25 8.58579 11.5858 8.25 12 8.25Z"></path>
                      <path fill="currentColor" d="M14 1C14.4142 1 14.75 1.33579 14.75 1.75C14.75 2.16421 14.4142 2.5 14 2.5H10C9.58579 2.5 9.25 2.16421 9.25 1.75C9.25 1.33579 9.58579 1 10 1H14Z"></path>
                    </svg>
                    {"08:20"}
                  </span>
                </div>
                {" "}
                <span style={{height: "9px", width: "92%", borderRadius: "6px", background: "#DED6E7"}}></span>
                <span style={{height: "9px", width: "60%", borderRadius: "6px", background: "#DED6E7"}}></span>
                {" "}
                <div style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "12px", border: "1.5px solid #ECE8F1", background: "#FFFFFF"}}>
                  <span style={{width: "24px", height: "24px", borderRadius: "50%", background: "#F5F1F9", color: "#C9281E", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    {"ক"}
                  </span>
                  <span style={{height: "9px", width: "60%", borderRadius: "6px", background: "#E9E1F1"}}></span>
                </div>
                <div style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "12px", border: "1.5px solid #C9281E", background: "#F5F1F9"}}>
                  <span style={{width: "24px", height: "24px", borderRadius: "50%", background: "#C9281E", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    {"খ"}
                  </span>
                  <span style={{height: "9px", width: "72%", borderRadius: "6px", background: "#E9C9C6"}}></span>
                </div>
                <div style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "12px", border: "1.5px solid #ECE8F1", background: "#FFFFFF"}}>
                  <span style={{width: "24px", height: "24px", borderRadius: "50%", background: "#F5F1F9", color: "#C9281E", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    {"গ"}
                  </span>
                  <span style={{height: "9px", width: "48%", borderRadius: "6px", background: "#E9E1F1"}}></span>
                </div>
                {" "}
              </div>
              {" "}
              <div className="pm-hide-m" style={{display: "flex", flexDirection: "column", gap: "20px"}}>
                {" "}
                <div style={{background: "#FFFFFF", border: "1px solid #ECE8F1", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px"}}>
                  {" "}
                  <span style={{fontSize: "14px", fontWeight: "700", color: "#221638"}}>
                    {"Mentor"}
                  </span>
                  {" "}
                  <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                    <span style={{width: "44px", height: "44px", borderRadius: "50%", background: "#221638", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center"}}>
                      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="currentColor" d="M18.3574 2.36425C18.5706 2.0092 19.0306 1.89436 19.3857 2.10742H19.3877L19.3887 2.10839L19.3926 2.11132L19.4023 2.11718C19.4097 2.12174 19.4188 2.12769 19.4297 2.13476C19.4517 2.14899 19.4814 2.16775 19.5166 2.19238C19.5869 2.24159 19.6817 2.31256 19.793 2.40527C20.0151 2.59036 20.3055 2.86719 20.5947 3.24316C21.1775 4.00088 21.75 5.15758 21.75 6.75C21.75 8.34265 21.1776 9.50007 20.5947 10.2578C20.3056 10.6336 20.015 10.9097 19.793 11.0947C19.6818 11.1874 19.5869 11.2584 19.5166 11.3076C19.4814 11.3322 19.4517 11.352 19.4297 11.3662C19.419 11.3731 19.4096 11.3783 19.4023 11.3828L19.3926 11.3896L19.3887 11.3916L19.3877 11.3926C19.3877 11.3926 19.3859 11.3931 19 10.75L19.3857 11.3935C19.0306 11.6064 18.5705 11.4908 18.3574 11.1357C18.1453 10.7821 18.2578 10.3237 18.6094 10.1094L18.6152 10.1064C18.6225 10.1017 18.6368 10.0927 18.6562 10.0791C18.6953 10.0518 18.7568 10.0059 18.833 9.94238C18.9858 9.81498 19.1948 9.61637 19.4053 9.34277C19.8224 8.8005 20.25 7.95734 20.25 6.75C20.25 5.54271 19.8224 4.69947 19.4053 4.15722C19.1948 3.88363 18.9858 3.68499 18.833 3.55761C18.757 3.49428 18.6953 3.44923 18.6562 3.42187L18.6094 3.39062C18.2579 3.17626 18.1453 2.71785 18.3574 2.36425Z"></path>
                        <path fill="currentColor" d="M10 2.75C12.2091 2.75 14 4.54086 14 6.75C14 8.95913 12.2091 10.75 10 10.75C7.79086 10.75 6 8.95913 6 6.75C6 4.54086 7.79086 2.75 10 2.75Z"></path>
                        <path fill="currentColor" d="M16.3291 4.41503C16.5143 4.04455 16.9655 3.89385 17.3359 4.0791L17.3369 4.08007L17.3428 4.083L17.3516 4.08691L17.373 4.09863C17.3893 4.10758 17.4094 4.1197 17.4326 4.13378C17.4789 4.16193 17.5385 4.20097 17.6064 4.25195C17.7423 4.35387 17.9155 4.50571 18.0859 4.71874C18.4346 5.15462 18.75 5.81787 18.75 6.75C18.75 7.68218 18.4347 8.34535 18.0859 8.78125C17.9154 8.99443 17.7424 9.14707 17.6064 9.24902C17.5384 9.30004 17.4789 9.33905 17.4326 9.36718C17.4095 9.38124 17.3893 9.39242 17.373 9.40136L17.3516 9.41308L17.3428 9.41699L17.3369 9.41992C17.3347 9.41673 17.3112 9.37141 17.0068 8.76269L17.3359 9.42089C16.9655 9.6061 16.5144 9.45625 16.3291 9.08593C16.1462 8.72006 16.2909 8.27534 16.6514 8.08593L16.6543 8.08496C16.6626 8.07989 16.6808 8.06777 16.7061 8.04882C16.7576 8.01015 16.8346 7.94305 16.9141 7.84375C17.0653 7.65464 17.25 7.31781 17.25 6.75C17.25 6.18225 17.0653 5.84533 16.9141 5.65624C16.8347 5.55702 16.7576 5.4908 16.7061 5.45214C16.6809 5.43328 16.6628 5.42121 16.6543 5.41601L16.6514 5.41406C16.2911 5.22471 16.1464 4.78084 16.3291 4.41503Z"></path>
                        <ellipse cx="10" cy="17.75" fill="currentColor" opacity=".5" rx="7" ry="4"></ellipse>
                      </svg>
                    </span>
                    <span style={{flex: "1", display: "flex", flexDirection: "column", gap: "6px"}}>
                      <span style={{height: "9px", width: "80%", borderRadius: "6px", background: "#E9E1F1"}}></span>
                      <span style={{height: "7px", width: "50%", borderRadius: "6px", background: "#EFEAF4"}}></span>
                    </span>
                  </div>
                  {" "}
                  <span style={{height: "36px", borderRadius: "999px", background: "#C9281E", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"}}>
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" d="M12 23C18.0751 23 23 18.0751 23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 13.7596 1.41318 15.4228 2.14781 16.8977C2.34303 17.2897 2.40801 17.7377 2.29483 18.1607L1.63966 20.6093C1.35525 21.6723 2.32772 22.6447 3.39068 22.3603L5.83932 21.7052C6.26233 21.592 6.71033 21.657 7.10228 21.8522C8.5772 22.5868 10.2404 23 12 23Z" opacity=".5"></path>
                      <path fill="currentColor" d="M10.9 12.0004C10.9 12.6079 11.3925 13.1004 12 13.1004C12.6075 13.1004 13.1 12.6079 13.1 12.0004C13.1 11.3929 12.6075 10.9004 12 10.9004C11.3925 10.9004 10.9 11.3929 10.9 12.0004Z"></path>
                      <path fill="currentColor" d="M6.5 12.0004C6.5 12.6079 6.99249 13.1004 7.6 13.1004C8.20751 13.1004 8.7 12.6079 8.7 12.0004C8.7 11.3929 8.20751 10.9004 7.6 10.9004C6.99249 10.9004 6.5 11.3929 6.5 12.0004Z"></path>
                      <path fill="currentColor" d="M15.3 12.0004C15.3 12.6079 15.7925 13.1004 16.4 13.1004C17.0075 13.1004 17.5 12.6079 17.5 12.0004C17.5 11.3929 17.0075 10.9004 16.4 10.9004C15.7925 10.9004 15.3 11.3929 15.3 12.0004Z"></path>
                    </svg>
                    {"Guideline"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div style={{background: "#FFFFFF", border: "1px solid #ECE8F1", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", alignItems: "center"}}>
                  {" "}
                  <span style={{fontSize: "14px", fontWeight: "700", color: "#221638", alignSelf: "flex-start"}}>
                    {"Progress"}
                  </span>
                  {" "}
                  <span style={{width: "96px", height: "96px", borderRadius: "50%", background: "conic-gradient(#C9281E 0 68%, #E9E1F1 68% 100%)", display: "flex", alignItems: "center", justifyContent: "center"}}>
                    <span style={{width: "72px", height: "72px", borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "800", color: "#221638"}}>
                      {"68%"}
                    </span>
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="pm-hide-m" style={{position: "absolute", left: "-44px", bottom: "-32px", display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #ECE8F1", boxShadow: "0 18px 40px rgba(34,22,56,0.16)", textAlign: "left"}}>
            {" "}
            <span style={{flexShrink: "0", width: "48px", height: "48px", borderRadius: "16px", background: "linear-gradient(145deg, #FDFBFF, #E9E1F1)", border: "1px solid #FFFFFF", boxShadow: "0 8px 18px rgba(34,22,56,0.10)", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" fillRule="evenodd" d="M15.3276 7.54199H8.67239C5.29758 7.54199 3.61017 7.54199 2.66232 8.52882C1.71447 9.51565 1.93748 11.0403 2.38351 14.0895L2.80648 16.9811C3.15626 19.3723 3.33115 20.5679 4.22834 21.2839C5.12553 21.9999 6.4488 21.9999 9.09534 21.9999H14.9046C17.5512 21.9999 18.8745 21.9999 19.7717 21.2839C20.6689 20.5679 20.8437 19.3723 21.1935 16.9811L21.6165 14.0895C22.0625 11.0403 22.2855 9.51564 21.3377 8.52882C20.3898 7.54199 18.7024 7.54199 15.3276 7.54199ZM14.5812 15.7942C15.1396 15.448 15.1396 14.5519 14.5812 14.2057L11.2096 12.1156C10.6669 11.7792 10 12.2171 10 12.9098V17.0901C10 17.7828 10.6669 18.2207 11.2096 17.8843L14.5812 15.7942Z" clipRule="evenodd"></path>
                <g fill="currentColor" opacity=".5">
                  <path d="M17.8604 4.72266C19.251 4.72267 20.391 5.56273 20.7715 6.67676C20.7794 6.69984 20.7877 6.72279 20.7949 6.7461C20.3968 6.62553 19.982 6.54694 19.5625 6.49317C18.4822 6.35469 17.1171 6.35539 15.5312 6.35547H8.63867C7.05289 6.35539 5.68771 6.35472 4.60742 6.49317C4.18799 6.54694 3.77312 6.62555 3.375 6.7461C3.3822 6.72289 3.38961 6.69975 3.39746 6.67676C3.77799 5.56272 4.91895 4.72266 6.30957 4.72266H17.8604Z"></path>
                  <path d="M15.4883 2C15.7208 1.99995 15.8999 2.00039 16.0557 2.01563C17.1631 2.12414 18.0696 2.78961 18.4541 3.68653H5.54297C5.92754 2.78944 6.83465 2.12399 7.94238 2.01563C8.09813 2.00041 8.27645 1.99995 8.50879 2H15.4883Z"></path>
                </g>
              </svg>
            </span>
            <span style={{display: "flex", flexDirection: "column"}}>
              <span style={{fontSize: "22px", fontWeight: "800", color: "#221638"}}>
                {"3,000+"}
              </span>
              <span style={{fontSize: "14px", color: "#5C5668"}}>
                {"Video tutorials"}
              </span>
            </span>
            {" "}
          </div>
          {" "}
          <div className="pm-hide-m" style={{position: "absolute", right: "-36px", top: "22px", display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", borderRadius: "999px", background: "#FFFFFF", border: "1px solid #ECE8F1", boxShadow: "0 18px 40px rgba(34,22,56,0.16)"}}>
            {" "}
            <span style={{width: "32px", height: "32px", borderRadius: "50%", background: "#FDECEA", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M18.3574 2.36425C18.5706 2.0092 19.0306 1.89436 19.3857 2.10742H19.3877L19.3887 2.10839L19.3926 2.11132L19.4023 2.11718C19.4097 2.12174 19.4188 2.12769 19.4297 2.13476C19.4517 2.14899 19.4814 2.16775 19.5166 2.19238C19.5869 2.24159 19.6817 2.31256 19.793 2.40527C20.0151 2.59036 20.3055 2.86719 20.5947 3.24316C21.1775 4.00088 21.75 5.15758 21.75 6.75C21.75 8.34265 21.1776 9.50007 20.5947 10.2578C20.3056 10.6336 20.015 10.9097 19.793 11.0947C19.6818 11.1874 19.5869 11.2584 19.5166 11.3076C19.4814 11.3322 19.4517 11.352 19.4297 11.3662C19.419 11.3731 19.4096 11.3783 19.4023 11.3828L19.3926 11.3896L19.3887 11.3916L19.3877 11.3926C19.3877 11.3926 19.3859 11.3931 19 10.75L19.3857 11.3935C19.0306 11.6064 18.5705 11.4908 18.3574 11.1357C18.1453 10.7821 18.2578 10.3237 18.6094 10.1094L18.6152 10.1064C18.6225 10.1017 18.6368 10.0927 18.6562 10.0791C18.6953 10.0518 18.7568 10.0059 18.833 9.94238C18.9858 9.81498 19.1948 9.61637 19.4053 9.34277C19.8224 8.8005 20.25 7.95734 20.25 6.75C20.25 5.54271 19.8224 4.69947 19.4053 4.15722C19.1948 3.88363 18.9858 3.68499 18.833 3.55761C18.757 3.49428 18.6953 3.44923 18.6562 3.42187L18.6094 3.39062C18.2579 3.17626 18.1453 2.71785 18.3574 2.36425Z"></path>
                <path fill="currentColor" d="M10 2.75C12.2091 2.75 14 4.54086 14 6.75C14 8.95913 12.2091 10.75 10 10.75C7.79086 10.75 6 8.95913 6 6.75C6 4.54086 7.79086 2.75 10 2.75Z"></path>
                <path fill="currentColor" d="M16.3291 4.41503C16.5143 4.04455 16.9655 3.89385 17.3359 4.0791L17.3369 4.08007L17.3428 4.083L17.3516 4.08691L17.373 4.09863C17.3893 4.10758 17.4094 4.1197 17.4326 4.13378C17.4789 4.16193 17.5385 4.20097 17.6064 4.25195C17.7423 4.35387 17.9155 4.50571 18.0859 4.71874C18.4346 5.15462 18.75 5.81787 18.75 6.75C18.75 7.68218 18.4347 8.34535 18.0859 8.78125C17.9154 8.99443 17.7424 9.14707 17.6064 9.24902C17.5384 9.30004 17.4789 9.33905 17.4326 9.36718C17.4095 9.38124 17.3893 9.39242 17.373 9.40136L17.3516 9.41308L17.3428 9.41699L17.3369 9.41992C17.3347 9.41673 17.3112 9.37141 17.0068 8.76269L17.3359 9.42089C16.9655 9.6061 16.5144 9.45625 16.3291 9.08593C16.1462 8.72006 16.2909 8.27534 16.6514 8.08593L16.6543 8.08496C16.6626 8.07989 16.6808 8.06777 16.7061 8.04882C16.7576 8.01015 16.8346 7.94305 16.9141 7.84375C17.0653 7.65464 17.25 7.31781 17.25 6.75C17.25 6.18225 17.0653 5.84533 16.9141 5.65624C16.8347 5.55702 16.7576 5.4908 16.7061 5.45214C16.6809 5.43328 16.6628 5.42121 16.6543 5.41601L16.6514 5.41406C16.2911 5.22471 16.1464 4.78084 16.3291 4.41503Z"></path>
                <ellipse cx="10" cy="17.75" fill="currentColor" opacity=".5" rx="7" ry="4"></ellipse>
              </svg>
            </span>
            <span style={{fontSize: "15px", fontWeight: "600", color: "#221638"}}>
              {"20+ Mentors"}
            </span>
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
