import React, { useState } from 'react';
import axios from 'axios';

const Register = () => {
  const [form, setForm] = useState({
    email: '',
    name: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: ''
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    try {
      const res = await axios.post('http://20.244.56.144/evaluation-service/register', form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto' }}>
      <h2>Register for Logging API</h2>
      <form onSubmit={handleSubmit}>
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required /><br />
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required /><br />
        <input name="mobileNo" placeholder="Mobile No" value={form.mobileNo} onChange={handleChange} required /><br />
        <input name="githubUsername" placeholder="GitHub Username" value={form.githubUsername} onChange={handleChange} required /><br />
        <input name="rollNo" placeholder="Roll No" value={form.rollNo} onChange={handleChange} required /><br />
        <input name="accessCode" placeholder="Access Code" value={form.accessCode} onChange={handleChange} required /><br />
        <button type="submit">Register</button>
      </form>
      {result && (
        <div style={{ marginTop: 20, color: 'green' }}>
          <h4>Registration Successful!</h4>
          <pre>{JSON.stringify(result, null, 2)}</pre>
          <b>Save your clientID and clientSecret!</b>
        </div>
      )}
      {error && <div style={{ color: 'red', marginTop: 20 }}>{error}</div>}
    </div>
  );
};

export default Register;
