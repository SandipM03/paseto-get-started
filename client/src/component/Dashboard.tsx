import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const Dashboard = () => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                // Hitting a protected route to verify the PASETO token in the cookie
                const response = await api.get('/me');
                setUser(response.data.user);
            } catch (err: any) {
                setError('Unauthorized - Please login');
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await api.post('/logout');
            navigate('/login');
        } catch (err) {
            console.error('Logout failed', err);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto', textAlign: 'center' }}>
            <h2>Protected Dashboard</h2>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {user && (
                <div>
                    <p>Welcome, <strong>{user.username}</strong>! You have successfully accessed a protected route with your PASETO token.</p>
                    <p>Your Email: {user.email}</p>
                    <button onClick={handleLogout} style={{ marginTop: '20px', padding: '10px 20px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;