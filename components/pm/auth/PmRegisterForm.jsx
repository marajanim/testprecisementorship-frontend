import React, { useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'
import A from '@/components/pm/A'
import { StudentSignInWithGoogle, StudentSignUpEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'

const EMPTY = { name: '', email: '', password: '' }

// Same sign-up as the old RegisterForm, in the new design.
export default function PmRegisterForm() {
  const router = useRouter()
  const [authValue, setAuthValue] = useState(EMPTY)
  const [spinner, setSpinner] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (authValue.name === '') return Toast('err', 'Please enter your name to sign up')
    if (authValue.email === '') return Toast('err', 'Please enter your email to sign up')
    if (authValue.password === '') return Toast('err', 'Please enter your password to sign up')
    if (authValue.password.length < 5) return Toast('err', 'Minimum password length is 5 characters')

    setSpinner(true)
    try {
      const response = await axios.post(StudentSignUpEnd, { name: authValue.name, email: authValue.email, password: authValue.password })
      if (response.status !== 200) throw new Error(response?.data?.msg || ' Something went wrong! Try again later.')
      Toast('success', 'Successfully Signed Up')
      setSpinner(false)
      setAuthValue(EMPTY)
      router.replace('/login')
    } catch (error) {
      setSpinner(false)
      Toast('err', error.response?.data?.msg || 'Something went wrong! Try again later.')
      setAuthValue(EMPTY)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{display: "flex", flexDirection: "column", gap: "20px"}}>
        {" "}
        <div style={{display: "flex", flexDirection: "column", gap: "10px"}}>
          <h1 style={{margin: "0", fontSize: "40px", lineHeight: "1.15", fontWeight: "800", letterSpacing: "-0.02em"}}>
            {"Create your account"}
          </h1>
          <p style={{margin: "0", fontSize: "17px", lineHeight: "1.8", color: "#5C5668"}}>
            {"তোমার জার্নি শুরু হোক আজ থেকেই।"}
          </p>
        </div>
        {" "}
        <div style={{display: "flex", flexDirection: "column", gap: "8px"}}>
          <label htmlFor="r-name" style={{fontSize: "14px", fontWeight: "600", color: "#221638"}}>
            {"Name "}
            <span style={{color: "#C9281E"}}>
              {"*"}
            </span>
          </label>
          <span style={{position: "relative", display: "block"}}>
            <input className="pm-inp" id="r-name" type="text" autoComplete="name" value={authValue.name} onChange={(e) => setAuthValue({ ...authValue, name: e.target.value })} placeholder="Enter your name" required={true} style={{width: "100%", height: "56px", boxSizing: "border-box", border: "1.5px solid #EFEAF4", borderRadius: "16px", background: "#FAF8FC", padding: "0 16px", fontFamily: "Inter, LiPurno, sans-serif", fontSize: "16px", color: "#221638", outline: "none", transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s", paddingLeft: "48px"}} />
            <span aria-hidden="true" style={{position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#716B7D", display: "flex", pointerEvents: "none"}}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                  <circle cx="12" cy="6" r="4"></circle>
                  <ellipse cx="12" cy="17" rx="7" ry="4"></ellipse>
                </g>
              </svg>
            </span>
          </span>
        </div>
        {" "}
        <div style={{display: "flex", flexDirection: "column", gap: "8px"}}>
          <label htmlFor="r-email" style={{fontSize: "14px", fontWeight: "600", color: "#221638"}}>
            {"Email "}
            <span style={{color: "#C9281E"}}>
              {"*"}
            </span>
          </label>
          <span style={{position: "relative", display: "block"}}>
            <input className="pm-inp" id="r-email" type="email" autoComplete="email" value={authValue.email} onChange={(e) => setAuthValue({ ...authValue, email: e.target.value })} placeholder="Enter your email" required={true} style={{width: "100%", height: "56px", boxSizing: "border-box", border: "1.5px solid #EFEAF4", borderRadius: "16px", background: "#FAF8FC", padding: "0 16px", fontFamily: "Inter, LiPurno, sans-serif", fontSize: "16px", color: "#221638", outline: "none", transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s", paddingLeft: "48px"}} />
            <span aria-hidden="true" style={{position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#716B7D", display: "flex", pointerEvents: "none"}}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                  <path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z"></path>
                  <path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8"></path>
                </g>
              </svg>
            </span>
          </span>
        </div>
        {" "}
        <div style={{display: "flex", flexDirection: "column", gap: "8px"}}>
          <div style={{display: "flex", flexDirection: "column", gap: "8px"}}>
            <label htmlFor="r-pass" style={{fontSize: "14px", fontWeight: "600", color: "#221638"}}>
              {"Password "}
              <span style={{color: "#C9281E"}}>
                {"*"}
              </span>
            </label>
            <span style={{position: "relative", display: "block"}}>
              <input className="pm-inp" id="r-pass" type={showPass ? "text" : "password"} autoComplete="new-password" value={authValue.password} onChange={(e) => setAuthValue({ ...authValue, password: e.target.value })} placeholder="Create a password" required={true} style={{width: "100%", height: "56px", boxSizing: "border-box", border: "1.5px solid #EFEAF4", borderRadius: "16px", background: "#FAF8FC", padding: "0 16px", fontFamily: "Inter, LiPurno, sans-serif", fontSize: "16px", color: "#221638", outline: "none", transition: "background 0.15s, border-color 0.15s, box-shadow 0.15s", paddingLeft: "48px", paddingRight: "56px"}} />
              <span aria-hidden="true" style={{position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#716B7D", display: "flex", pointerEvents: "none"}}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                    <path d="M8 22H16C18.8284 22 20.2426 22 21.1213 21.1213C22 20.2426 22 18.8284 22 16C22 13.1716 22 11.7574 21.1213 10.8787C20.2426 10 18.8284 10 16 10H8C5.17157 10 3.75736 10 2.87868 10.8787C2 11.7574 2 13.1716 2 16C2 18.8284 2 20.2426 2.87868 21.1213C3.75736 22 5.17157 22 8 22Z"></path>
                    <path d="M12 14V18"></path>
                    <path d="M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10"></path>
                  </g>
                </svg>
              </span>
              <button type="button" className="pm-eye" aria-label={showPass ? "Hide password" : "Show password"} aria-pressed={showPass} onClick={() => setShowPass(!showPass)} style={{position: "absolute", right: "8px", top: "8px", width: "40px", height: "40px", border: "none", borderRadius: "12px", background: "transparent", color: "#716B7D", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer"}}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" d="M2 7C2 7 2.94141 9.19661 5 11.1288C6.61629 12.6459 8.92126 14 12 14M22 7C22 7 21.0586 9.19661 19 11.1288C18.0872 11.9856 16.9547 12.7904 15.5872 13.3287C14.5334 13.7435 13.34 14 12 14M12 14V16.5M5 11.1288L3.5 12.6288M15.5872 13.3287L17 15.5M19 11.1288L20.5 12.6288M8.41281 13.3287L7 15.5"></path>
                </svg>
              </button>
            </span>
          </div>
          <p style={{margin: "0", fontSize: "14px", lineHeight: "1.6", color: "#5C5668"}}>
            {"At least 5 characters. Use upper and lower case letters, numbers and symbols to make it stronger."}
          </p>
        </div>
        {" "}
        <button type="submit" className="pm-bp" disabled={spinner} style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "56px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#C9281E", color: "#FFFFFF", border: "none", cursor: "pointer", fontFamily: "Inter, LiPurno, sans-serif", width: "100%", width: "100%", opacity: spinner ? 0.7 : 1}}>
          {spinner ? "Please wait…" : "Register"}
        </button>
        {" "}
        <div aria-hidden="true" style={{display: "flex", alignItems: "center", gap: "14px", fontSize: "14px", color: "#5C5668"}}>
          <span style={{flex: "1", height: "1px", background: "#ECE8F1"}}></span>
          {"or"}
          <span style={{flex: "1", height: "1px", background: "#ECE8F1"}}></span>
        </div>
        <A className="pm-chip" href={StudentSignInWithGoogle} style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "56px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#FFFFFF", color: "#221638", border: "1.5px solid #E9E1F1", width: "100%"}}>
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"></path>
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"></path>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"></path>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"></path>
          </svg>
          {"Sign up with Google"}
        </A>
        {" "}
        <p style={{margin: "0", textAlign: "center", fontSize: "16px", color: "#5C5668"}}>
          {"Already have an account? "}
          <A href="/login" style={{fontWeight: "700", color: "#C9281E"}}>
            {"Log in"}
          </A>
        </p>
        {" "}
      </form>
  )
}
