// "use client";

// import React, { useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   Sparkles,
//   Shield,
//   User,
//   Users,
//   Lock,
//   ArrowRight,
//   CheckCircle,
//   Mail,
//   Eye,
//   EyeOff,
//   RefreshCw,
//   Database,
//   Workflow,
// } from "lucide-react";

// const DEMO_USERS = [
//   {
//     role: "ADMINISTRATOR",
//     name: "Soppari Ramesh",
//     email: "admin@example.com",
//     badge: "Full Global Access",
//     desc: "Oversee all teams, manage users, workflow transitions and sync operations.",
//     icon: Shield,
//     color: "from-violet-500 to-purple-600",
//     glow: "group-hover:shadow-purple-500/20",
//   },
//   {
//     role: "TEAM MANAGER",
//     name: "Ganesh",
//     email: "manager1@example.com",
//     badge: "Team Alpha Scope",
//     desc: "Manage, assign and monitor applications within the Operations Alpha team.",
//     icon: Users,
//     color: "from-cyan-500 to-blue-600",
//     glow: "group-hover:shadow-blue-500/20",
//   },
//   {
//     role: "EXECUTIVE",
//     name: "Niranjan",
//     email: "executive1@example.com",
//     badge: "Assigned Applications",
//     desc: "Process assigned cases, advance workflow steps and complete work items.",
//     icon: User,
//     color: "from-emerald-400 to-teal-600",
//     glow: "group-hover:shadow-emerald-500/20",
//   },
// ];

// export default function LoginPage() {
//   const router = useRouter();

//   const [email, setEmail] = useState("admin@example.com");
//   const [password, setPassword] = useState("Password123!");
//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleLogin = async (
//     loginEmail = email,
//     loginPassword = password
//   ) => {
//     setIsLoading(true);
//     setError("");

//     try {
//       const res = await fetch("/api/auth/login", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           email: loginEmail,
//           password: loginPassword,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data?.error?.message || "Invalid credentials");
//       }

//       router.push("/dashboard");
//       router.refresh();
//     } catch (err: any) {
//       setError(err?.message || "Something went wrong");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <main className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
//       {/* BACKGROUND */}
//       <div className="absolute inset-0">
//         <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-purple-600/20 blur-[120px]" />
//         <div className="absolute right-[-150px] top-[10%] h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
//         <div className="absolute bottom-[-200px] left-[30%] h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[140px]" />

//         <div
//           className="absolute inset-0 opacity-[0.08]"
//           style={{
//             backgroundImage:
//               "linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px)",
//             backgroundSize: "50px 50px",
//           }}
//         />
//       </div>

//       {/* DECORATIVE LIGHTS */}
//       <div className="absolute left-0 top-1/3 h-px w-1/3 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />
//       <div className="absolute right-0 top-1/2 h-px w-1/3 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />

//       <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-8 sm:px-8 lg:px-10">
//         {/* HEADER */}
//         <header className="mb-10 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-400/30 bg-gradient-to-br from-purple-500 to-blue-600 shadow-lg shadow-purple-600/30">
//               <Sparkles className="h-5 w-5" />
//             </div>

//             <div>
//               <h1 className="text-lg font-bold tracking-tight sm:text-xl">
//                 Workflow<span className="text-purple-400">Flow</span>
//               </h1>
//               <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">
//                 Management Platform
//               </p>
//             </div>
//           </div>

//           <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-400 sm:flex">
//             <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
//             System Operational
//           </div>
//         </header>

//         {/* MAIN GRID */}
//         <div className="grid flex-1 items-center gap-10 pb-10 lg:grid-cols-12">
//           {/* LEFT */}
//           <div className="lg:col-span-7">
//             <div className="mb-8">
//               <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-purple-300">
//                 <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
//                 Secure Workspace
//               </div>

//               <h2 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">
//               Customer Application &
//                 <span className="block bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
//                   Workflow Management System.
//                 </span>
//               </h2>
//             </div>


//             {/* DEMO USERS */}
//             <div className="mb-3 flex items-center justify-between">
//               <div>
//                 <h3 className="text-sm font-bold text-white">
//                   1-Click Demo Profiles
//                 </h3>
//                 <p className="mt-1 text-[11px] text-slate-500">
//                   Select a role to test the assessment
//                 </p>
//               </div>

//               <span className="rounded-lg border border-purple-400/20 bg-purple-500/10 px-2.5 py-1 text-[10px] font-semibold text-purple-300">
//                 ASSESSMENT TESTING
//               </span>
//             </div>

//             <div className="space-y-3">
//               {DEMO_USERS.map((demo) => (
//                 <button
//                   key={demo.email}
//                   type="button"
//                   disabled={isLoading}
//                   onClick={() => {
//                     setEmail(demo.email);
//                     setPassword("Password123!");
//                     handleLogin(demo.email, "Password123!");
//                   }}
//                   className={`group relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.07] hover:shadow-2xl ${demo.glow}`}
//                 >
//                   <div
//                     className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${demo.color}`}
//                   />

//                   <div className="flex items-center gap-4">
//                     <div
//                       className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${demo.color} shadow-lg`}
//                     >
//                       <demo.icon className="h-6 w-6 text-white" />
//                     </div>

//                     <div className="min-w-0 flex-1">
//                       <div className="flex flex-wrap items-center gap-2">
//                         <span className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
//                           {demo.role}
//                         </span>

//                         <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-semibold text-slate-300">
//                           {demo.badge}
//                         </span>
//                       </div>

//                       <h4 className="mt-1 text-sm font-bold text-white">
//                         {demo.name}
//                       </h4>

//                       <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500">
//                         {demo.desc}
//                       </p>

//                       <p className="mt-1 font-mono text-[10px] text-purple-400">
//                         {demo.email}
//                       </p>
//                     </div>

//                     <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all group-hover:border-purple-400/40 group-hover:bg-purple-500/10 sm:flex">
//                       <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
//                     </div>
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* RIGHT LOGIN */}
//           <div className="lg:col-span-5">
//             <div className="relative">
//               {/* GLOW */}
//               <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-purple-600/30 via-blue-600/20 to-cyan-500/30 blur-xl" />

//               <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1124]/95 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
//                 {/* TOP DECORATION */}
//                 <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />

//                 <div className="relative">
//                   <div className="mb-7 flex items-center gap-4">
//                     <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/20 bg-gradient-to-br from-purple-500/20 to-blue-500/20">
//                       <Lock className="h-5 w-5 text-purple-300" />
//                     </div>

//                     <div>
//                       <h3 className="text-xl font-bold text-white">
//                         Welcome Back
//                       </h3>
//                       <p className="mt-1 text-xs text-slate-500">
//                         Sign in to access your workspace
//                       </p>
//                     </div>
//                   </div>

//                   {/* ERROR */}
//                   {error && (
//                     <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
//                       <span className="h-2 w-2 rounded-full bg-red-400" />
//                       {error}
//                     </div>
//                   )}

//                   <form
//                     onSubmit={(e) => {
//                       e.preventDefault();
//                       handleLogin();
//                     }}
//                     className="space-y-5"
//                   >
//                     {/* EMAIL */}
//                     <div>
//                       <label className="mb-2 block text-xs font-semibold text-slate-300">
//                         Email Address
//                       </label>

//                       <div className="group relative">
//                         <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition-colors group-focus-within:text-purple-400" />

//                         <input
//                           type="email"
//                           required
//                           value={email}
//                           onChange={(e) => setEmail(e.target.value)}
//                           placeholder="admin@example.com"
//                           className="h-12 w-full rounded-xl border border-white/10 bg-[#070c1b] pl-11 pr-4 text-sm text-white outline-none transition-all placeholder:text-slate-700 focus:border-purple-500/60 focus:bg-[#080e20] focus:ring-4 focus:ring-purple-500/10"
//                         />
//                       </div>
//                     </div>

//                     {/* PASSWORD */}
//                     <div>
//                       <div className="mb-2 flex items-center justify-between">
//                         <label className="text-xs font-semibold text-slate-300">
//                           Password
//                         </label>

//                         <button
//                           type="button"
//                           className="text-[10px] font-medium text-purple-400 transition hover:text-purple-300"
//                         >
//                           Forgot Password?
//                         </button>
//                       </div>

//                       <div className="group relative">
//                         <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition-colors group-focus-within:text-purple-400" />

//                         <input
//                           type={showPassword ? "text" : "password"}
//                           required
//                           value={password}
//                           onChange={(e) => setPassword(e.target.value)}
//                           placeholder="••••••••••"
//                           className="h-12 w-full rounded-xl border border-white/10 bg-[#070c1b] pl-11 pr-11 text-sm text-white outline-none transition-all placeholder:text-slate-700 focus:border-purple-500/60 focus:ring-4 focus:ring-purple-500/10"
//                         />

//                         <button
//                           type="button"
//                           onClick={() => setShowPassword(!showPassword)}
//                           className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 transition hover:text-white"
//                         >
//                           {showPassword ? (
//                             <EyeOff className="h-4 w-4" />
//                           ) : (
//                             <Eye className="h-4 w-4" />
//                           )}
//                         </button>
//                       </div>
//                     </div>

//                     {/* REMEMBER */}
//                     <div className="flex items-center justify-between">
//                       <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
//                         <input
//                           type="checkbox"
//                           defaultChecked
//                           className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 accent-purple-600"
//                         />
//                         Remember me
//                       </label>

//                       <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
//                         <Shield className="h-3.5 w-3.5" />
//                         Secure Login
//                       </div>
//                     </div>

//                     {/* LOGIN */}
//                     <button
//                       type="submit"
//                       disabled={isLoading}
//                       className="group relative flex h-12 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-sm font-bold text-white shadow-lg shadow-purple-600/20 transition-all hover:scale-[1.01] hover:shadow-purple-600/30 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

//                       {isLoading ? (
//                         <>
//                           <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
//                           Signing In...
//                         </>
//                       ) : (
//                         <>
//                           Sign In to Portal
//                           <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
//                         </>
//                       )}
//                     </button>
//                   </form>

//                   {/* DIVIDER */}
//                   <div className="my-7 flex items-center gap-3">
//                     <div className="h-px flex-1 bg-white/10" />
//                     <span className="text-[10px] uppercase tracking-widest text-slate-600">
//                       Demo Access
//                     </span>
//                     <div className="h-px flex-1 bg-white/10" />
//                   </div>

//                   {/* DEMO PASSWORD */}
//                   <div className="rounded-2xl border border-purple-400/10 bg-purple-500/[0.06] p-4">
//                     <div className="flex items-center gap-3">
//                       <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10">
//                         <Database className="h-4 w-4 text-purple-400" />
//                       </div>

//                       <div className="flex-1">
//                         <p className="text-[10px] uppercase tracking-wider text-slate-500">
//                           Demo Password
//                         </p>
//                         <p className="mt-1 font-mono text-xs font-bold text-purple-300">
//                           Password123!
//                         </p>
//                       </div>

//                       <CheckCircle className="h-4 w-4 text-emerald-400" />
//                     </div>
//                   </div>

//                   {/* SECURITY */}
//                   <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.04] p-3">
//                     <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />

//                     <div>
//                       <p className="text-xs font-semibold text-emerald-300">
//                         Enterprise Security
//                       </p>

//                       <p className="mt-1 text-[10px] leading-4 text-slate-500">
//                         Your account is protected with role-based permissions,
//                         secure authentication and resilient data synchronization.
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* FOOTER */}
//         <footer className="border-t border-white/5 pt-5">
//           <div className="flex flex-col items-center justify-between gap-3 text-[10px] text-slate-600 sm:flex-row">
//             <div className="flex items-center gap-4">
//               <span className="flex items-center gap-1.5">
//                 <Shield className="h-3 w-3" />
//                 Secure Access
//               </span>

//               <span className="flex items-center gap-1.5">
//                 <CheckCircle className="h-3 w-3" />
//                 Role Based
//               </span>

//               <span className="flex items-center gap-1.5">
//                 <RefreshCw className="h-3 w-3" />
//                 Real-time Sync
//               </span>
//             </div>

//             <span>© 2026 Workflow Management Systems</span>
//           </div>
//         </footer>
//       </section>
//     </main>
//   );
// }


"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Password123!");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Invalid email or password"
        );
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#060816] flex items-center justify-center px-4">

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 h-[450px] w-[450px] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-blue-600/20 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />
      </div>

      {/* Login Container */}
      <div className="relative z-10 w-full max-w-[420px]">

        {/* Glow */}
        <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-violet-600/30 via-blue-600/20 to-cyan-500/20 blur-2xl" />

        {/* Card */}
        <div className="relative rounded-[24px] border border-white/10 bg-[#0c1224]/95 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">

          {/* Logo */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-violet-600/40 blur-xl" />

              {/* <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 shadow-lg">
                <ShieldCheck className="h-7 w-7 text-white" />
              </div> */}
            </div>
          </div>

          {/* Heading */}
          <div className="mt-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Welcome Back
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Sign in to your administrator account
            </p>
          </div>

          {/* Admin Badge */}
          <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />

            <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
              Administrator
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="mt-7 space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Email Address
              </label>

              <div className="group relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition group-focus-within:text-violet-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#070c1b] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-violet-500/60 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Password
              </label>

              <div className="group relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition group-focus-within:text-violet-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#070c1b] pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-violet-500/60 focus:ring-4 focus:ring-violet-500/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 transition hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember */}
            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-3.5 w-3.5 accent-violet-600"
                />
                Remember me
              </label>

              <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure Login
              </span>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="group relative flex h-12 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:scale-[1.01] hover:shadow-violet-600/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Admin Credentials */}
          <div className="mt-6 rounded-xl border border-violet-500/15 bg-violet-500/[0.05] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-violet-400" />

              <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                Demo Credentials
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2">
                <span className="text-slate-500">
                  Email
                </span>

                <span className="font-mono text-slate-300">
                  admin@example.com
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2">
                <span className="text-slate-500">
                  Password
                </span>

                <span className="font-mono text-violet-300">
                  Password123!
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-[10px] text-slate-600">
            Administrator access only
          </p>
        </div>
      </div>
    </main>
  );
}