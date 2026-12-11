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
        <div className="py-4 mx-auto" style={{ maxWidth: 440 }}>
            <form onSubmit={submit} className="card border-0 shadow-sm p-4">
                <p className="text-success fw-bold small mb-1">Welcome back</p>
                <h1 className="h4 mb-3">Log in to Connectree</h1>

                <label className="form-label small fw-semibold">Email</label>
                <input
                    className="form-control mb-3"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <label className="form-label small fw-semibold">Password</label>
                <input
                    className="form-control mb-3"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button className="btn btn-success w-100 mb-2" type="submit">Log in</button>
                <button className="btn btn-link btn-sm text-success w-100" type="button" onClick={goSignup}>
                    New here? Create an account
                </button>
                {message && <p className="mt-3 mb-0 text-danger small">{message}</p>}
            </form>
        </div>
    )
}
