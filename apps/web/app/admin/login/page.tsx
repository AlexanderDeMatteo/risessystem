"use client"

import { useState, useEffect, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { signIn } from "@/lib/firebase/auth"
import { useAuth } from "@/contexts/auth-context"
import { Loader2, AlertCircle } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { user } = useAuth()

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      router.push("/admin/dashboard")
    }
  }, [user, router])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await signIn(email, password)
      // Auth context will update automatically, redirect handled by useEffect
      router.push("/admin/dashboard")
    } catch (err: unknown) {
      let errorMessage = "AUTHENTICATION FAILED"
      
      if (err && typeof err === "object" && "code" in err) {
        const errorCode = err.code as string
        switch (errorCode) {
          case "auth/user-not-found":
            errorMessage = "USER NOT FOUND"
            break
          case "auth/wrong-password":
            errorMessage = "INVALID CREDENTIALS"
            break
          case "auth/invalid-email":
            errorMessage = "INVALID EMAIL FORMAT"
            break
          case "auth/user-disabled":
            errorMessage = "ACCOUNT DISABLED"
            break
          case "auth/too-many-requests":
            errorMessage = "TOO MANY ATTEMPTS // TRY AGAIN LATER"
            break
          default:
            errorMessage = "AUTHENTICATION FAILED"
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-zinc-950 overflow-hidden relative">
      {/* Animated Grid Background */}
      <div 
        className="absolute inset-0 opacity-30 animate-grid-pan"
        style={{
          backgroundImage: 'linear-gradient(rgba(204, 255, 0, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(204, 255, 0, 0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      {/* CRT Scanline Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-50 animate-scanline"
        style={{
          background: 'linear-gradient(transparent 50%, rgba(204, 255, 0, 0.03) 50%)',
          backgroundSize: '100% 4px',
        }}
      />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-2xl mx-auto px-4">
        <div className="space-y-8 animate-in zoom-in-95 fade-in duration-500">
          {/* System Badge */}
          <div className="flex justify-center">
            <div className="px-4 py-1.5 rounded-full border border-[#ccff00] bg-[#ccff00]/10 text-white text-xs font-mono tracking-wider animate-neon-pulse">
              SYSTEM ONLINE // V1.0.0
            </div>
          </div>

          {/* Main Title Section */}
          <div className="text-center space-y-2">
            <h1 className="text-5xl font-bold text-white uppercase tracking-tight">
              RISESSYSTEM
            </h1>
            <h2 className="text-3xl font-bold text-[#ccff00] uppercase tracking-tight">
              ACCESS_PORTAL
            </h2>
            <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
              ESTABLISH SECURE UPLINK TO FACILITY
            </p>
          </div>

          {/* Login Card */}
          <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
            <form onSubmit={handleSubmit}>
              <CardHeader className="pb-4">
                <Label htmlFor="email" className="text-zinc-300 text-xs uppercase tracking-wider">
                  EMAIL ADDRESS
                </Label>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/20 border border-red-500/50 text-red-400 text-xs uppercase tracking-wider font-mono">
                    <AlertCircle className="h-4 w-4" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={loading}
                    className="bg-zinc-950 border-2 border-[#ccff00] text-white placeholder:text-zinc-400 rounded-lg h-12 focus-visible:ring-[#ccff00] focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-[0_0_15px_#ccff00] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-zinc-300 text-xs uppercase tracking-wider">
                    PASSWORD
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="bg-zinc-950 border-2 border-[#ccff00] text-white placeholder:text-zinc-400 rounded-lg h-12 focus-visible:ring-[#ccff00] focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-[0_0_15px_#ccff00] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider h-12 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      AUTHENTICATING...
                    </>
                  ) : (
                    <>
                      INITIALIZE SESSION
                      <span className="ml-2">→</span>
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Footer Links */}
          <div className="flex justify-between text-zinc-400 text-sm pt-4">
            <a href="#" className="hover:text-[#ccff00] transition-colors">
              • NEED HELP?
            </a>
            <a href="#" className="hover:text-[#ccff00] transition-colors">
              LOCATE NEARBY
            </a>
          </div>

          {/* Legal Disclaimer */}
          <p className="text-zinc-500 text-xs uppercase text-center pt-4 border-t border-zinc-800">
            BY ACCESSING THIS PORTAL YOU AGREE TO RISESSYSTEM PROTOCOLS V1.0
          </p>
        </div>
      </div>
    </main>
  )
}