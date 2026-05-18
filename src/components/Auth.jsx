import { useState } from 'react'

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const getUsers = () => JSON.parse(localStorage.getItem('users') || '[]')
  const saveUsers = (users) => localStorage.setItem('users', JSON.stringify(users))

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!form.email || !form.password) {
      setError('Please fill in all required fields')
      return
    }

    if (!isLogin && !form.name) {
      setError('Please enter your name')
      return
    }

    const users = getUsers()

    if (isLogin) {
      const user = users.find(u => u.email === form.email && u.password === form.password)
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user))
        onLogin(user)
      } else {
        setError('Invalid email or password')
      }
    } else {
      if (users.find(u => u.email === form.email)) {
        setError('Email already registered')
        return
      }
      const newUser = {
        id: Date.now(),
        name: form.name,
        email: form.email,
        password: form.password
      }
      saveUsers([...users, newUser])
      localStorage.setItem('currentUser', JSON.stringify(newUser))
      onLogin(newUser)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">📄</span>
          <h1>InvoicePro</h1>
          <p>{isLogin ? 'Sign in to your account' : 'Create your account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
          )}
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value.toLowerCase() })}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Min 6 characters"
              minLength="6"
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn-primary auth-btn">
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <button onClick={() => { setIsLogin(!isLogin); setError('') }}>
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Auth
