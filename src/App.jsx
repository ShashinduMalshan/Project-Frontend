import { useState, useEffect } from 'react'

function UsersPage() {
  const [users, setUsers] = useState([])
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'CUSTOMER', picture: null })

  const fetchUsers = async () => {
    const res = await fetch('/api/users')
    if (res.ok) setUsers(await res.json())
  }

  useEffect(() => { fetchUsers() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('name', formData.name)
    data.append('email', formData.email)
    data.append('password', formData.password)
    data.append('role', formData.role)
    if (formData.picture) data.append('picture', formData.picture)

    await fetch('/api/users/register', { method: 'POST', body: data })
    fetchUsers()
    setFormData({ name: '', email: '', password: '', role: 'CUSTOMER', picture: null })
  }

  const handleDelete = async (id) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    fetchUsers()
  }

  return (
    <div>
      <div className="header-bar">
        <h2>Users Management</h2>
        <button className="btn" onClick={fetchUsers}>Refresh</button>
      </div>

      <div className="card">
        <h3>Register New User</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div className="form-group"><label>Name</label><input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
          <div className="form-group"><label>Email</label><input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
          <div className="form-group"><label>Password</label><input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} /></div>
          <div className="form-group"><label>Role</label>
            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
              <option value="CUSTOMER">Customer</option>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="form-group"><label>Picture</label><input type="file" onChange={e => setFormData({...formData, picture: e.target.files[0]})} /></div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-success" style={{width: '100%'}}>Create User</button>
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
                <td><button className="btn btn-danger" onClick={() => handleDelete(u.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [formData, setFormData] = useState({ userId: '', appointmentDate: '', appointmentTime: '', serviceType: '' })

  const fetchAppointments = async () => {
    const res = await fetch('/api/appointments')
    if (res.ok) setAppointments(await res.json())
  }

  useEffect(() => { fetchAppointments() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    fetchAppointments()
    setFormData({ userId: '', appointmentDate: '', appointmentTime: '', serviceType: '' })
  }

  const handleDelete = async (id) => {
    await fetch(`/api/appointments/${id}`, { method: 'DELETE' })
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
          <div className="form-group"><label>User ID</label><input required type="number" value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})} /></div>
          <div className="form-group"><label>Service Type</label><input required value={formData.serviceType} onChange={e => setFormData({...formData, serviceType: e.target.value})} /></div>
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
                <td>{a.id}</td>
                <td>{a.userId}</td>
                <td>{a.serviceType}</td>
                <td>{a.appointmentDate} {a.appointmentTime}</td>
                <td>{a.status}</td>
                <td><button className="btn btn-danger" onClick={() => handleDelete(a.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function QueuePage() {
  const [queue, setQueue] = useState([])
  const [formData, setFormData] = useState({ appointmentId: '', customerName: '' })

  const fetchQueue = async () => {
    const res = await fetch('/api/queues/waiting')
    if (res.ok) setQueue(await res.json())
  }

  useEffect(() => { fetchQueue() }, [])

  const handleCheckIn = async (e) => {
    e.preventDefault()
    await fetch(`/api/queues/checkin?appointmentId=${formData.appointmentId}&customerName=${formData.customerName}`, { method: 'POST' })
    fetchQueue()
    setFormData({ appointmentId: '', customerName: '' })
  }

  const handleCallNext = async () => {
    await fetch('/api/queues/next', { method: 'POST' })
    fetchQueue()
  }

  const handleComplete = async (id) => {
    await fetch(`/api/queues/${id}/complete`, { method: 'POST' })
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
        <h3>Waiting Room</h3>
        <table>
          <thead>
            <tr><th>Token</th><th>Customer Name</th><th>Status</th><th>Check-in Time</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {queue.map(q => (
              <tr key={q.id}>
                <td><h2>{q.tokenNumber}</h2></td>
                <td>{q.customerName}</td>
                <td>{q.status}</td>
                <td>{q.checkInTime}</td>
                <td>
                  <button className="btn btn-success" onClick={() => handleComplete(q.id)}>Mark Complete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('users')

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>Smart Queue</h2>
        <nav>
          <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 Users</button>
          <button className={activeTab === 'appointments' ? 'active' : ''} onClick={() => setActiveTab('appointments')}>📅 Appointments</button>
          <button className={activeTab === 'queue' ? 'active' : ''} onClick={() => setActiveTab('queue')}>⏱️ Queue</button>
        </nav>
      </aside>
      
      <main className="main-content">
        {activeTab === 'users' && <UsersPage />}
        {activeTab === 'appointments' && <AppointmentsPage />}
        {activeTab === 'queue' && <QueuePage />}
      </main>
    </div>
  )
}

export default App
