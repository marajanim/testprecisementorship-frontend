import React from 'react'
import A from '@/components/pm/A'

// Split login / register layout from the design: form on the left, brand panel on the right.
export default function AuthShell({ page = 'login', children }) {
  return (
  <div style={{background: "#FFFFFF", minWidth: "320px"}} className={`pmx pmx-${page}`}>
    {" "}
    <main className="pm-split" style={{minHeight: "940px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.1fr)", background: "#FFFFFF"}}>
      {" "}
      <div className="pm-fpad" style={{display: "flex", flexDirection: "column", gap: "24px", padding: "40px 64px"}}>
        {" "}
        <A href="/" aria-label="Precise Mentorship home" style={{display: "flex", alignSelf: "flex-start", textDecoration: "none"}}>
          <span style={{display: "flex", alignItems: "center", gap: "10px"}}>
            <img className="pm-pmk" src="/images/pm/logo-mark.png" alt="" style={{width: "36px", height: "36px", flexShrink: "0"}} />
            <span style={{display: "flex", flexDirection: "column", lineHeight: "1.05"}}>
              <span className="pm-wpk" style={{fontSize: "13px", fontWeight: "700", letterSpacing: "0.02em", color: "#C9281E"}}>
                {"Precise"}
              </span>
              <span className="pm-wmk" style={{fontSize: "19px", fontWeight: "800", letterSpacing: "-0.01em", color: "#221638"}}>
                {"Mentorship"}
              </span>
            </span>
          </span>
        </A>
        {" "}
        <div className="pm-mob" aria-hidden="true" style={{position: "relative", overflow: "hidden", borderRadius: "24px", padding: "20px", background: "radial-gradient(120% 120% at 0% 0%, #6A4C93 0%, #2E1F4A 55%, #1A1030 100%)", color: "#FFFFFF", flexDirection: "column", gap: "14px"}}>
          {" "}
          <img src="/images/pm/logo-mark.png" alt="" style={{position: "absolute", right: "-14px", bottom: "-18px", width: "104px", height: "104px", transform: "rotate(-8deg)", opacity: "0.95"}} />
          {" "}
          <p style={{position: "relative", margin: "0", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "26px", lineHeight: "1.3", maxWidth: "240px"}}>
            {"স্বপ্ন তোমার। পথচলায় আমরা একসাথে।"}
          </p>
          {" "}
          <span style={{position: "relative", display: "flex", flexWrap: "wrap", gap: "8px", fontSize: "13px", fontWeight: "600", maxWidth: "250px"}}>
            <span style={{height: "30px", padding: "0 10px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center"}}>
              {"3,000+ Videos"}
            </span>
            <span style={{height: "30px", padding: "0 10px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center"}}>
              {"20+ Mentors"}
            </span>
          </span>
          {" "}
        </div>
        {" "}
        <div style={{flex: "1", display: "flex", alignItems: "center", justifyContent: "center"}}>
          <div style={{width: "100%", maxWidth: "420px"}}>
            {children}
          </div>
        </div>
        {" "}
      </div>
      {" "}
      <div className="pm-hide-m" aria-hidden="true" style={{margin: "16px 16px 16px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1.35fr 1fr 1fr", gap: "14px"}}>
        {" "}
        <div style={{gridColumn: "span 2", borderRadius: "28px", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", position: "relative", minHeight: "0", background: "radial-gradient(120% 120% at 0% 0%, #6A4C93 0%, #2E1F4A 55%, #1A1030 100%)", color: "#FFFFFF"}}>
          {" "}
          <span style={{position: "absolute", right: "-80px", top: "-100px", width: "320px", height: "320px", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.12)"}}></span>
          {" "}
          <img src="/images/pm/logo-mark.png" alt="" style={{position: "absolute", right: "30px", bottom: "26px", width: "150px", height: "150px", transform: "rotate(-8deg)"}} />
          {" "}
          <span style={{position: "relative", alignSelf: "flex-start", height: "32px", padding: "0 12px", borderRadius: "999px", background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.24)", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center"}}>
            {"PM Academy · সঠিক পরিশ্রমে সফল আমি"}
          </span>
          {" "}
          <p style={{position: "relative", margin: "0", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "42px", lineHeight: "1.3", maxWidth: "380px"}}>
            {"স্বপ্ন তোমার।"}
            <br />
            {"পথচলায় আমরা একসাথে।"}
          </p>
        </div>
        {" "}
        <div style={{borderRadius: "28px", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", position: "relative", minHeight: "0", background: "#F5F1F9"}}>
          <span style={{flexShrink: "0", width: "52px", height: "52px", borderRadius: "16px", background: "linear-gradient(145deg, #FDFBFF, #E9E1F1)", border: "1px solid #FFFFFF", boxShadow: "0 8px 18px rgba(34,22,56,0.10)", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" fillRule="evenodd" d="M15.3276 7.54199H8.67239C5.29758 7.54199 3.61017 7.54199 2.66232 8.52882C1.71447 9.51565 1.93748 11.0403 2.38351 14.0895L2.80648 16.9811C3.15626 19.3723 3.33115 20.5679 4.22834 21.2839C5.12553 21.9999 6.4488 21.9999 9.09534 21.9999H14.9046C17.5512 21.9999 18.8745 21.9999 19.7717 21.2839C20.6689 20.5679 20.8437 19.3723 21.1935 16.9811L21.6165 14.0895C22.0625 11.0403 22.2855 9.51564 21.3377 8.52882C20.3898 7.54199 18.7024 7.54199 15.3276 7.54199ZM14.5812 15.7942C15.1396 15.448 15.1396 14.5519 14.5812 14.2057L11.2096 12.1156C10.6669 11.7792 10 12.2171 10 12.9098V17.0901C10 17.7828 10.6669 18.2207 11.2096 17.8843L14.5812 15.7942Z" clipRule="evenodd"></path>
              <g fill="currentColor" opacity=".5">
                <path d="M17.8604 4.72266C19.251 4.72267 20.391 5.56273 20.7715 6.67676C20.7794 6.69984 20.7877 6.72279 20.7949 6.7461C20.3968 6.62553 19.982 6.54694 19.5625 6.49317C18.4822 6.35469 17.1171 6.35539 15.5312 6.35547H8.63867C7.05289 6.35539 5.68771 6.35472 4.60742 6.49317C4.18799 6.54694 3.77312 6.62555 3.375 6.7461C3.3822 6.72289 3.38961 6.69975 3.39746 6.67676C3.77799 5.56272 4.91895 4.72266 6.30957 4.72266H17.8604Z"></path>
                <path d="M15.4883 2C15.7208 1.99995 15.8999 2.00039 16.0557 2.01563C17.1631 2.12414 18.0696 2.78961 18.4541 3.68653H5.54297C5.92754 2.78944 6.83465 2.12399 7.94238 2.01563C8.09813 2.00041 8.27645 1.99995 8.50879 2H15.4883Z"></path>
              </g>
            </svg>
          </span>
          <span>
            <span style={{display: "block", fontSize: "34px", fontWeight: "800", letterSpacing: "-0.02em", color: "#221638"}}>
              {"3,000+"}
            </span>
            <span style={{fontSize: "15px", color: "#5C5668"}}>
              {"Video tutorials"}
            </span>
          </span>
        </div>
        {" "}
        <div style={{borderRadius: "28px", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", position: "relative", minHeight: "0", background: "#FDECEA"}}>
          <span style={{flexShrink: "0", width: "52px", height: "52px", borderRadius: "16px", background: "linear-gradient(145deg, #FDFBFF, #E9E1F1)", border: "1px solid #FFFFFF", boxShadow: "0 8px 18px rgba(34,22,56,0.10)", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M21 15.9983V9.99826C21 7.16983 21 5.75562 20.1213 4.87694C19.3529 4.10856 18.175 4.01211 16 4H8C5.82497 4.01211 4.64706 4.10856 3.87868 4.87694C3 5.75562 3 7.16983 3 9.99826V15.9983C3 18.8267 3 20.2409 3.87868 21.1196C4.75736 21.9983 6.17157 21.9983 9 21.9983H15C17.8284 21.9983 19.2426 21.9983 20.1213 21.1196C21 20.2409 21 18.8267 21 15.9983Z" opacity=".5"></path>
              <path fill="currentColor" d="M14.4883 10.4521C14.791 10.1696 15.2652 10.1857 15.5479 10.4883C15.8304 10.791 15.8143 11.2652 15.5117 11.5479L11.2256 15.5479C10.9374 15.8168 10.4903 15.8168 10.2021 15.5479L8.48828 13.9482C8.18548 13.6656 8.16953 13.1915 8.45215 12.8887C8.73475 12.5859 9.2089 12.569 9.51172 12.8516L10.7139 13.9736L14.4883 10.4521Z"></path>
              <path fill="currentColor" d="M14.5 2C15.3284 2 16 2.67157 16 3.5V4.5C16 5.32843 15.3284 6 14.5 6H9.5C8.67157 6 8 5.32843 8 4.5V3.5C8 2.67157 8.67157 2 9.5 2H14.5Z"></path>
            </svg>
          </span>
          <span>
            <span style={{display: "block", fontSize: "34px", fontWeight: "800", letterSpacing: "-0.02em", color: "#221638"}}>
              {"5,000+"}
            </span>
            <span style={{fontSize: "15px", color: "#5C5668"}}>
              {"Quizzes"}
            </span>
          </span>
        </div>
        {" "}
        <div style={{borderRadius: "28px", padding: "26px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", position: "relative", minHeight: "0", background: "#FDECEA"}}>
          <span style={{flexShrink: "0", width: "52px", height: "52px", borderRadius: "16px", background: "linear-gradient(145deg, #FDFBFF, #E9E1F1)", border: "1px solid #FFFFFF", boxShadow: "0 8px 18px rgba(34,22,56,0.10)", color: "#C9281E", display: "flex", alignItems: "center", justifyContent: "center"}}>
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M18.3574 2.36425C18.5706 2.0092 19.0306 1.89436 19.3857 2.10742H19.3877L19.3887 2.10839L19.3926 2.11132L19.4023 2.11718C19.4097 2.12174 19.4188 2.12769 19.4297 2.13476C19.4517 2.14899 19.4814 2.16775 19.5166 2.19238C19.5869 2.24159 19.6817 2.31256 19.793 2.40527C20.0151 2.59036 20.3055 2.86719 20.5947 3.24316C21.1775 4.00088 21.75 5.15758 21.75 6.75C21.75 8.34265 21.1776 9.50007 20.5947 10.2578C20.3056 10.6336 20.015 10.9097 19.793 11.0947C19.6818 11.1874 19.5869 11.2584 19.5166 11.3076C19.4814 11.3322 19.4517 11.352 19.4297 11.3662C19.419 11.3731 19.4096 11.3783 19.4023 11.3828L19.3926 11.3896L19.3887 11.3916L19.3877 11.3926C19.3877 11.3926 19.3859 11.3931 19 10.75L19.3857 11.3935C19.0306 11.6064 18.5705 11.4908 18.3574 11.1357C18.1453 10.7821 18.2578 10.3237 18.6094 10.1094L18.6152 10.1064C18.6225 10.1017 18.6368 10.0927 18.6562 10.0791C18.6953 10.0518 18.7568 10.0059 18.833 9.94238C18.9858 9.81498 19.1948 9.61637 19.4053 9.34277C19.8224 8.8005 20.25 7.95734 20.25 6.75C20.25 5.54271 19.8224 4.69947 19.4053 4.15722C19.1948 3.88363 18.9858 3.68499 18.833 3.55761C18.757 3.49428 18.6953 3.44923 18.6562 3.42187L18.6094 3.39062C18.2579 3.17626 18.1453 2.71785 18.3574 2.36425Z"></path>
              <path fill="currentColor" d="M10 2.75C12.2091 2.75 14 4.54086 14 6.75C14 8.95913 12.2091 10.75 10 10.75C7.79086 10.75 6 8.95913 6 6.75C6 4.54086 7.79086 2.75 10 2.75Z"></path>
              <path fill="currentColor" d="M16.3291 4.41503C16.5143 4.04455 16.9655 3.89385 17.3359 4.0791L17.3369 4.08007L17.3428 4.083L17.3516 4.08691L17.373 4.09863C17.3893 4.10758 17.4094 4.1197 17.4326 4.13378C17.4789 4.16193 17.5385 4.20097 17.6064 4.25195C17.7423 4.35387 17.9155 4.50571 18.0859 4.71874C18.4346 5.15462 18.75 5.81787 18.75 6.75C18.75 7.68218 18.4347 8.34535 18.0859 8.78125C17.9154 8.99443 17.7424 9.14707 17.6064 9.24902C17.5384 9.30004 17.4789 9.33905 17.4326 9.36718C17.4095 9.38124 17.3893 9.39242 17.373 9.40136L17.3516 9.41308L17.3428 9.41699L17.3369 9.41992C17.3347 9.41673 17.3112 9.37141 17.0068 8.76269L17.3359 9.42089C16.9655 9.6061 16.5144 9.45625 16.3291 9.08593C16.1462 8.72006 16.2909 8.27534 16.6514 8.08593L16.6543 8.08496C16.6626 8.07989 16.6808 8.06777 16.7061 8.04882C16.7576 8.01015 16.8346 7.94305 16.9141 7.84375C17.0653 7.65464 17.25 7.31781 17.25 6.75C17.25 6.18225 17.0653 5.84533 16.9141 5.65624C16.8347 5.55702 16.7576 5.4908 16.7061 5.45214C16.6809 5.43328 16.6628 5.42121 16.6543 5.41601L16.6514 5.41406C16.2911 5.22471 16.1464 4.78084 16.3291 4.41503Z"></path>
              <ellipse cx="10" cy="17.75" fill="currentColor" opacity=".5" rx="7" ry="4"></ellipse>
            </svg>
          </span>
          <span>
            <span style={{display: "block", fontSize: "34px", fontWeight: "800", letterSpacing: "-0.02em", color: "#221638"}}>
              {"20+"}
            </span>
            <span style={{fontSize: "15px", color: "#5C5668"}}>
              {"Mentors"}
            </span>
          </span>
        </div>
        {" "}
        <div style={{borderRadius: "28px", padding: "26px", display: "flex", flexDirection: "row", justifyContent: "flex-start", overflow: "hidden", position: "relative", minHeight: "0", background: "#221638", color: "#FFFFFF", alignItems: "center", gap: "18px"}}>
          <span aria-hidden="true" style={{display: "flex", alignItems: "center"}}>
            <span style={{width: "26px", height: "26px", borderRadius: "50%", background: "#C9281E", border: "2px solid #FFFFFF", marginLeft: "0px", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                  <circle cx="12" cy="6" r="4"></circle>
                  <ellipse cx="12" cy="17" rx="7" ry="4"></ellipse>
                </g>
              </svg>
            </span>
            <span style={{width: "26px", height: "26px", borderRadius: "50%", background: "#785A9D", border: "2px solid #FFFFFF", marginLeft: "-9px", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                  <circle cx="12" cy="6" r="4"></circle>
                  <ellipse cx="12" cy="17" rx="7" ry="4"></ellipse>
                </g>
              </svg>
            </span>
            <span style={{width: "26px", height: "26px", borderRadius: "50%", background: "#221638", border: "2px solid #FFFFFF", marginLeft: "-9px", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center"}}>
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                  <circle cx="12" cy="6" r="4"></circle>
                  <ellipse cx="12" cy="17" rx="7" ry="4"></ellipse>
                </g>
              </svg>
            </span>
          </span>
          <span>
            <span style={{display: "block", fontSize: "34px", fontWeight: "800"}}>
              {"2,000+"}
            </span>
            <span style={{fontSize: "15px", color: "#E9E1F1"}}>
              {"Students"}
            </span>
          </span>
        </div>
        {" "}
      </div>
      {" "}
    </main>
    {" "}
  </div>

  )
}
