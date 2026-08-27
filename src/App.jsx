import { useState, useEffect } from 'react'
import './index.css'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isLoginMode, setIsLoginMode] = useState(true)
  
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    const res = await fetch('http://136.68.143.215/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, password: loginPassword })
    })
    
    if (res.ok) {
      const data = await res.json()
      localStorage.setItem('token', data.accessToken)
      setToken(data.accessToken)
    } else {
      alert("Login failed! Please check your credentials.")
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('name', regName)
    data.append('email', regEmail)
    data.append('password', regPassword)
    data.append('role', 'ADMIN')
    data.append('picture', new Blob([]), 'empty.png')

    const res = await fetch('http://136.68.143.215/api/users/register', {
      method: 'POST',
      body: data
    })
    
    if (res.ok) {
      alert("Registration successful! You can now login. ✅")
      setIsLoginMode(true)
    } else {
      alert("Registration failed.")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  if (!token || token === "undefined") {
    return (
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f5f7fa'}}>
        <div className="card" style={{width: '400px'}}>
          <h2 style={{textAlign: 'center', marginBottom: '20px'}}>{isLoginMode ? 'Smart Queue Login' : 'Register First User'}</h2>
          
          {isLoginMode ? (
            <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              <div className="form-group"><label>Email</label><input type="email" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} /></div>
              <div className="form-group"><label>Password</label><input type="password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} /></div>
              <button type="submit" className="btn btn-success">Login</button>
              <div style={{textAlign: 'center', marginTop: '10px'}}>
                <button type="button" className="btn" onClick={() => setIsLoginMode(false)}>Need an account? Register</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              <div className="form-group"><label>Name</label><input required value={regName} onChange={e => setRegName(e.target.value)} /></div>
              <div className="form-group"><label>Email</label><input type="email" required value={regEmail} onChange={e => setRegEmail(e.target.value)} /></div>
              <div className="form-group"><label>Password</label><input type="password" required value={regPassword} onChange={e => setRegPassword(e.target.value)} /></div>
              <button type="submit" className="btn btn-success">Register</button>
              <div style={{textAlign: 'center', marginTop: '10px'}}>
                <button type="button" className="btn" onClick={() => setIsLoginMode(true)}>Back to Login</button>
              </div>
            </form>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>Smart Queue</h2>
        <nav>
          <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>📊 Dashboard</button>
          <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 Users</button>
          <button className={activeTab === 'appointments' ? 'active' : ''} onClick={() => setActiveTab('appointments')}>📅 Appointments</button>
          <button className={activeTab === 'queue' ? 'active' : ''} onClick={() => setActiveTab('queue')}>⏱️ Queue</button>
        </nav>
        <button className="btn btn-danger" style={{marginTop: 'auto', margin: '20px'}} onClick={handleLogout}>Logout</button>
      </aside>
      
      <main className="main-content">
        {activeTab === 'dashboard' && <DashboardPage token={token} />}
        {activeTab === 'users' && <UsersPage token={token} />}
        {activeTab === 'appointments' && <AppointmentsPage token={token} />}
        {activeTab === 'queue' && <QueuePage token={token} />}
      </main>
    </div>
  )
}

function DashboardPage({ token }) {
  const [serving, setServing] = useState(null)
  const [nextCustomer, setNextCustomer] = useState(null)
  const [totalWaiting, setTotalWaiting] = useState(0)
  const [totalCompleted, setTotalCompleted] = useState(0)
  const [currentTime, setCurrentTime] = useState(new Date())

  const fetchDashboardData = async () => {
    try {
      const waitingRes = await fetch('http://136.68.143.215/api/queues/waiting', { headers: { 'Authorization': `Bearer ${token}` } })
      if (waitingRes.ok) {
        const waitingList = await waitingRes.json()
        setTotalWaiting(waitingList.length)
        if (waitingList.length > 0) {
          setNextCustomer(waitingList[0])
        } else {
          setNextCustomer(null)
        }
      }

      const servingRes = await fetch('http://136.68.143.215/api/queues/serving', { headers: { 'Authorization': `Bearer ${token}` } })
      if (servingRes.ok) {
        const servingList = await servingRes.json()
        if (servingList.length > 0) {
          setServing(servingList[0])
        } else {
          setServing(null)
        }
      }
      
      const completeRes = await fetch('http://136.68.143.215/api/queues/completed/count', { headers: { 'Authorization': `Bearer ${token}` } })
      if (completeRes.ok) {
        const count = await completeRes.json()
        setTotalCompleted(count)
      }
    } catch (e) {
      console.error("Failed to fetch dashboard data")
    }
  }

  useEffect(() => {
    fetchDashboardData()
    const intervalId = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    
    // Auto refresh data every 5 seconds
    const dataInterval = setInterval(fetchDashboardData, 5000)

    return () => {
      clearInterval(intervalId)
      clearInterval(dataInterval)
    }
  }, [])

  return (
    <div>
      <div className="header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>System Dashboard</h2>
        <div style={{ textAlign: 'right' }}>
          <h3 style={{ margin: 0, color: '#007bff' }}>{currentTime.toLocaleTimeString()}</h3>
          <p style={{ margin: 0, color: '#666' }}>{currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        
        {/* Currently Serving Widget */}
        <div className="card" style={{ textAlign: 'center', background: '#e3f2fd', border: '2px solid #2196f3' }}>
          <h3 style={{ color: '#1976d2' }}>Currently Serving</h3>
          {serving ? (
            <div>
              <h1 style={{ fontSize: '3rem', margin: '10px 0', color: '#0d47a1' }}>{serving.queueNumber}</h1>
              <h2 style={{ margin: '0' }}>{serving.customerName}</h2>
              <p style={{ color: '#555' }}>Started: {new Date(serving.serveTime).toLocaleTimeString()}</p>
            </div>
          ) : (
            <div style={{ padding: '30px 0', color: '#555' }}>
              <h2>No one is being served</h2>
              <p>Call the next customer from the Queue tab.</p>
            </div>
          )}
        </div>

        {/* Next Customer Widget */}
        <div className="card" style={{ textAlign: 'center', background: '#f5f5f5', border: '2px solid #e0e0e0' }}>
          <h3 style={{ color: '#616161' }}>Next in Line</h3>
          {nextCustomer ? (
            <div>
              <h1 style={{ fontSize: '3rem', margin: '10px 0', color: '#424242' }}>{nextCustomer.queueNumber}</h1>
              <h2 style={{ margin: '0' }}>{nextCustomer.customerName}</h2>
              <p style={{ color: '#555' }}>Waiting since: {new Date(nextCustomer.checkInTime).toLocaleTimeString()}</p>
            </div>
          ) : (
            <div style={{ padding: '30px 0', color: '#555' }}>
              <h2>Queue is Empty!</h2>
              <p>No more customers waiting.</p>
            </div>
          )}
        </div>

      </div>

      {/* Summary Widget */}
      <div className="card" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', color: '#ff9800', margin: '10px 0' }}>{totalWaiting}</h2>
          <p style={{ color: '#666', margin: 0, fontWeight: 'bold' }}>People Waiting in Queue</p>
        </div>
        <div style={{ textAlign: 'center', borderLeft: '2px solid #eee', paddingLeft: '50px' }}>
          <h2 style={{ fontSize: '2.5rem', color: '#4caf50', margin: '10px 0' }}>{totalCompleted}</h2>
          <p style={{ color: '#666', margin: 0, fontWeight: 'bold' }}>Customers Completed</p>
        </div>
      </div>

    </div>
  )
}

function UsersPage({ token }) {
  const [users, setUsers] = useState([])
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'USER', picture: null })
  const [editingId, setEditingId] = useState(null)

  const fetchUsers = async () => {
    const res = await fetch('http://136.68.143.215/api/users', { headers: { 'Authorization': `Bearer ${token}` } })
    if (res.ok) setUsers(await res.json())
  }

  useEffect(() => { fetchUsers() }, [])

  const handleEditClick = (u) => {
    setEditingId(u.id)
    setFormData({ name: u.name, email: u.email, password: '', role: u.role, picture: null })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setFormData({ name: '', email: '', password: '', role: 'USER', picture: null })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('name', formData.name)
    data.append('email', formData.email)
    data.append('password', formData.password) 
    data.append('role', formData.role)
    if (formData.picture) data.append('picture', formData.picture)
    else data.append('picture', new Blob([]), 'empty.png')

    if (editingId) {
      const res = await fetch(`http://136.68.143.215/api/users/${editingId}`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}` }, body: data })
      if (res.ok) {
        alert("User updated successfully! ✅")
        setEditingId(null)
        setFormData({ name: '', email: '', password: '', role: 'USER', picture: null })
        fetchUsers()
      } else {
        alert("Failed to update user. Please make sure the password is not empty.")
      }
    } else {
      const res = await fetch('http://136.68.143.215/api/users/register', { method: 'POST', body: data })
      if (res.ok) {
        alert("User saved successfully! ✅")
        setFormData({ name: '', email: '', password: '', role: 'USER', picture: null })
        fetchUsers()
      } else {
        alert("Failed to save user.")
      }
    }
  }

  return (
    <div>
      <div className="header-bar">
        <h2>User Management</h2>
        <button className="btn" onClick={fetchUsers}>Refresh</button>
      </div>

      <div className="card">
        <h3>{editingId ? "Update User" : "Create New User"}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div className="form-group"><label>Name</label><input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
          <div className="form-group"><label>Email</label><input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
          <div className="form-group"><label>Password</label><input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} /></div>
          <div className="form-group">
            <label>Role</label>
            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
              <option value="USER">User</option>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="form-group"><label>Picture (Optional)</label><input type="file" onChange={e => setFormData({...formData, picture: e.target.files[0]})} /></div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
            <button type="submit" className="btn btn-success" style={{flex: 1}}>{editingId ? "Save Updates" : "Create User"}</button>
            {editingId && <button type="button" className="btn btn-danger" onClick={handleCancelEdit}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>User List</h3>
        <table>
          <thead>
            <tr><th>Picture</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.pictureUrl ? <img src={u.pictureUrl} className="user-avatar" alt="Avatar"/> : 'N/A'}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <button className="btn" style={{background: '#007bff', color: 'white'}} onClick={() => handleEditClick(u)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AppointmentsPage({ token }) {
  const [appointments, setAppointments] = useState([])
  const [usersList, setUsersList] = useState([])
  const [formData, setFormData] = useState({ userId: '', appointmentDate: '', appointmentTime: '', serviceType: '' })

  const fetchAppointments = async () => {
    const res = await fetch('http://136.68.143.215/api/appointments', { headers: { 'Authorization': `Bearer ${token}` } })
    if (res.ok) setAppointments(await res.json())
  }
  
  const fetchUsersForDropdown = async () => {
    const res = await fetch('http://136.68.143.215/api/users', { headers: { 'Authorization': `Bearer ${token}` } })
    if (res.ok) {
      const data = await res.json()
      setUsersList(data)
      if (data.length > 0) setFormData(prev => ({...prev, userId: data[0].id})) 
    }
  }

  useEffect(() => { 
    fetchAppointments()
    fetchUsersForDropdown()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await fetch('http://136.68.143.215/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(formData)
    })
    
    if (res.ok) {
      alert("Appointment booked successfully! ✅")
      fetchAppointments()
      setFormData({ ...formData, appointmentDate: '', appointmentTime: '' })
    } else {
      alert("Failed to book appointment! Server error.")
    }
  }

  const handleDelete = async (id) => {
    await fetch(`http://136.68.143.215/api/appointments/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } })
    fetchAppointments()
  }

  return (
    <div>
      <div className="header-bar">
        <h2>Appointments Management</h2>
        <button className="btn" onClick={fetchAppointments}>Refresh</button>
      </div>

      <div className="card">
        <h3>Book Appointment</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          
          <div className="form-group">
            <label>Select User</label>
            <select required value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})}>
              <option value="" disabled>-- Select a User --</option>
              {usersList.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Service Type</label>
            <select required value={formData.serviceType} onChange={e => setFormData({...formData, serviceType: e.target.value})}>
              <option value="" disabled>-- Select Service --</option>
              <option value="Consultation">Consultation</option>
              <option value="General Checkup">General Checkup</option>
              <option value="Specialist Visit">Specialist Visit</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Other">Other</option>
            </select>
          </div>
          
          <div className="form-group"><label>Date</label><input required type="date" value={formData.appointmentDate} onChange={e => setFormData({...formData, appointmentDate: e.target.value})} /></div>
          <div className="form-group"><label>Time</label><input required type="time" value={formData.appointmentTime} onChange={e => setFormData({...formData, appointmentTime: e.target.value})} /></div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gridColumn: 'span 2' }}>
            <button type="submit" className="btn btn-success" style={{width: '100%'}}>Create Appointment</button>
          </div>
        </form>
      </div>
      <div className="card">
        <h3>Upcoming Appointments</h3>
        <table>
          <thead>
            <tr><th>ID</th><th>User ID</th><th>Service</th><th>Date & Time</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {appointments.map(a => (
              <tr key={a.id}>
                <td>{a.id}</td><td>{a.userId}</td><td>{a.serviceType}</td><td>{a.appointmentDate} {a.appointmentTime}</td><td>{a.status}</td>
                <td><button className="btn btn-danger" onClick={() => handleDelete(a.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function QueuePage({ token }) {
  const [queue, setQueue] = useState([])
  const [formData, setFormData] = useState({ appointmentId: '', customerName: '' })

  const fetchQueue = async () => {
    const res = await fetch('http://136.68.143.215/api/queues/active', { headers: { 'Authorization': `Bearer ${token}` } })
    if (res.ok) setQueue(await res.json())
  }
  useEffect(() => { fetchQueue() }, [])

  const handleCheckIn = async (e) => {
    e.preventDefault()
    const res = await fetch(`http://136.68.143.215/api/queues/checkin?appointmentId=${formData.appointmentId}&customerName=${formData.customerName}`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } })
    if (res.ok) {
      alert("Customer added to queue! ✅")
      fetchQueue()
      setFormData({ appointmentId: '', customerName: '' })
    } else {
      alert("Failed to add to queue.")
    }
  }

  const handleCallNext = async () => {
    await fetch('http://136.68.143.215/api/queues/next', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } })
    fetchQueue()
  }

  const handleComplete = async (id) => {
    await fetch(`http://136.68.143.215/api/queues/${id}/complete`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } })
    fetchQueue()
  }

  return (
    <div>
      <div className="header-bar">
        <h2>Queue Management</h2>
        <div>
          <button className="btn btn-success" style={{marginRight: '10px'}} onClick={handleCallNext}>Call Next Customer</button>
          <button className="btn" onClick={fetchQueue}>Refresh</button>
        </div>
      </div>
      <div className="card">
        <h3>Walk-in / Check-in Customer</h3>
        <form onSubmit={handleCheckIn} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div className="form-group"><label>Appointment ID (Optional)</label><input value={formData.appointmentId} onChange={e => setFormData({...formData, appointmentId: e.target.value})} /></div>
          <div className="form-group"><label>Customer Name</label><input required value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} /></div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gridColumn: 'span 2' }}>
            <button type="submit" className="btn btn-success" style={{width: '100%'}}>Check-in to Queue</button>
          </div>
        </form>
      </div>
      <div className="card">
        <h3>Active Room (Serving & Waiting)</h3>
        <table>
          <thead>
            <tr><th>Token</th><th>Customer Name</th><th>Status</th><th>Check-in Time</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {queue.map(q => (
              <tr key={q.id}>
                <td><h2>{q.queueNumber}</h2></td><td>{q.customerName}</td><td><strong style={{color: q.status === 'SERVING' ? '#1976d2' : '#ff9800'}}>{q.status}</strong></td><td>{new Date(q.checkInTime).toLocaleString()}</td>
                <td><button className="btn btn-success" onClick={() => handleComplete(q.id)}>Mark Complete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default App
