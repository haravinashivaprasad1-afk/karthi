import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../services/api';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('stats');
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalAccounts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, accountsRes, statsRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getAllAccounts(),
        adminAPI.getStats(),
      ]);
      setUsers(usersRes.data);
      setAccounts(accountsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      await adminAPI.toggleUserStatus(userId);
      toast.success('User status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleUpdateUserRole = async (userId, role) => {
    try {
      await adminAPI.updateUserRole(userId, role);
      toast.success('User role updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update user role');
    }
  };

  const handleToggleAccountStatus = async (accountId) => {
    try {
      await adminAPI.toggleAccountStatus(accountId);
      toast.success('Account status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update account status');
    }
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Admin Dashboard</h1>
        <div style={styles.userInfo}>
          <span>Welcome, {user.fullName}</span>
          <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={activeTab === 'stats' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
        <button
          style={activeTab === 'users' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('users')}
        >
          Manage Users
        </button>
        <button
          style={activeTab === 'accounts' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('accounts')}
        >
          Manage Accounts
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'stats' && (
          <div>
            <h2>System Statistics</h2>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <h3>Total Users</h3>
                <p style={styles.statNumber}>{stats.totalUsers}</p>
              </div>
              <div style={styles.statCard}>
                <h3>Total Accounts</h3>
                <p style={styles.statNumber}>{stats.totalAccounts}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2>Manage Users</h2>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                        style={styles.select}
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>
                      <span style={{
                        color: u.active ? '#52c41a' : '#ff4d4f',
                        fontWeight: 'bold',
                      }}>
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleUserStatus(u.id)}
                        style={u.active ? styles.dangerBtn : styles.successBtn}
                      >
                        {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'accounts' && (
          <div>
            <h2>Manage Accounts</h2>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Account Number</th>
                  <th>Type</th>
                  <th>Balance</th>
                  <th>User ID</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td>{acc.id}</td>
                    <td>{acc.accountNumber}</td>
                    <td>{acc.accountType}</td>
                    <td>${acc.balance.toFixed(2)}</td>
                    <td>{acc.id}</td>
                    <td>
                      <span style={{
                        color: acc.active ? '#52c41a' : '#ff4d4f',
                        fontWeight: 'bold',
                      }}>
                        {acc.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleAccountStatus(acc.id)}
                        style={acc.active ? styles.dangerBtn : styles.successBtn}
                      >
                        {acc.active ? 'Freeze' : 'Unfreeze'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#722ed1',
    color: 'white',
    borderRadius: '8px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  logoutBtn: {
    padding: '10px 20px',
    backgroundColor: '#ff4d4f',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  tab: {
    padding: '10px 20px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  activeTab: {
    padding: '10px 20px',
    backgroundColor: '#722ed1',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  content: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
  },
  statCard: {
    padding: '30px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    textAlign: 'center',
  },
  statNumber: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#1890ff',
    margin: '10px 0',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  select: {
    padding: '5px',
    borderRadius: '4px',
    border: '1px solid #ddd',
  },
  successBtn: {
    padding: '5px 10px',
    backgroundColor: '#52c41a',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  dangerBtn: {
    padding: '5px 10px',
    backgroundColor: '#ff4d4f',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '20px',
  },
};

export default AdminDashboard;
