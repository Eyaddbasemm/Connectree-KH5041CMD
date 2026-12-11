import { useState } from "react";
import { clientId } from "./api";

export default function Login({ onSuccess, goSignup }){
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')

    async function submit(e){
        e.preventDefault()

        const res = await fetch('http://localhost:5000/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                email,
                password,
                clientId: clientId()
            })
        })

        const data = await res.json().catch(() => ({}))
        if (res.ok) onSuccess(data.user)
        else setMessage(data.message || 'Login failed')
    }

    return(
        <section className="auth-wrap">
            <div className="band-inner">
                <div className="row align-items-center justify-content-center g-5">
                    <div className="col-lg-5">
                        <h1 className="display-title mb-3" style={{ fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', color: '#102a1f' }}>
                            Welcome back.
                        </h1>
                        <p className="fs-5 text-secondary mb-0">
                            Sign in to apply for open volunteer programs, track your service hours, or manage your organization.
                        </p>
                    </div>
                    <div className="col-lg-5">
                        <form onSubmit={submit} className="clean-panel p-4 p-md-5 shadow-sm">
                            <h2 className="h4 fw-bold mb-3">Log in</h2>

                            <label className="form-label small fw-semibold">Email</label>
                            <input
                                className="form-control field-input mb-3"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            <label className="form-label small fw-semibold">Password</label>
                            <input
                                className="form-control field-input mb-3"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            <button className="btn btn-brand w-100 mb-2" type="submit">Log in</button>
                            <button className="btn btn-link btn-sm text-dark w-100" type="button" onClick={goSignup}>
                                New here? Create an account
                            </button>
                            {message && <p className="mt-3 mb-0 text-danger small">{message}</p>}
                        </form>
                    </div>
                </div>
            </div>
        </section>
    )
}
