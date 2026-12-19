import { signInWithPopup } from 'firebase/auth'
import React from 'react'
import { auth, googleProvider } from '../../utils/firebase'
import api from '../../utils/axios'
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redux/userSlice';
import SideBar from '../components/SideBar';
import ChatArea from '../components/ChatArea';
import Artifact from '../components/Artifact';

function Home() {
    const {userData}=useSelector(state=>state.user)
    const dispatch=useDispatch()
    const [loginError, setLoginError] = React.useState("")
    const [loading, setLoading] = React.useState(false)

    const handleLogin = async (token) => {
        try {
            const { data } = await api.post("/api/auth/login", { token })
            dispatch(setUserdata(data))
        } catch (error) {
            console.error("Backend login error:", error)
            setLoginError(error?.response?.data?.message || "Server login error. Please check backend connection.")
        }
    }

    const googleLogin = async () => {
        setLoginError("")
        setLoading(true)
        try {
            const data = await signInWithPopup(auth, googleProvider)
            const token = await data.user.getIdToken()
            await handleLogin(token)
        } catch (error) {
            console.error("Google login error:", error)
            if (error?.code === "auth/popup-blocked") {
                setLoginError("Popup was blocked by your browser. Please allow popups for localhost:5173.")
            } else if (error?.code === "auth/popup-closed-by-user") {
                setLoginError("Sign-in popup was closed. Please try again.")
            } else {
                setLoginError(error?.message || "Google sign-in failed.")
            }
        } finally {
            setLoading(false)
        }
    }
    return (
        <div className='h-screen  flex bg-[#0d0f14] text-white overflow-hidden'>

<SideBar/>
<ChatArea/>
<Artifact/>




{!userData &&   <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur'>
                <div className='w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5'>
                    <div className='flex flex-col gap-1'>
                        <h2 className='text-[17px] font-semibold text-slate-100 tracking-tight'>Welcome to CortexAI</h2>
                        <p className='text-[13px] text-slate-500'>Please login to continue using the app.</p>
                    </div>

                    {loginError && (
                        <p className='text-[12px] text-red-400 bg-red-950/40 border border-red-800/40 rounded-lg p-2.5 leading-relaxed'>
                            {loginError}
                        </p>
                    )}

                    <button 
                        disabled={loading}
                        className='w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 disabled:opacity-60 transition-all duration-150 cursor-pointer' 
                        onClick={googleLogin}
                    >
                        <FcGoogle size={15} />
                        {loading ? "Signing in..." : "Continue With Google"}
                    </button>
                </div>
            </div>}
          
        </div>
    )
}

export default Home
